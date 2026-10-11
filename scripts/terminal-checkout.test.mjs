import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
function load(file, require = () => { throw Error('Unexpected import'); }) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, { exports, require });
  return exports;
}
const { createTerminalCheckout } = load('../src/lib/terminal/checkout.ts');
const { collectTerminalIntent, requireTerminalPermissions, resetTerminalAccount } = load('../src/lib/terminal/sdk.native.ts', () => ({ NativeModules: {}, Platform: { OS: 'ios' } }));
const attempt = { key: 'same-key', actorId: 'user', organizationId: 'org', bookingId: 'booking' };
const intent = { id: 'pi_example', clientSecret: 'test-only' };
function fixture(extra = {}) {
  const calls = [];
  let checks = 0;
  const deps = {
    assertCurrent: () => { checks++; },
    reserve: async a => { calls.push('reserve'); return a; },
    beginOrResume: async () => { calls.push('begin'); return intent; },
    collectAndConfirm: async () => { calls.push('collect'); },
    reconcile: async () => { calls.push('reconcile'); return { status: 'pending' }; },
    acknowledge: async () => { calls.push('acknowledge'); },
    ...extra,
  };
  return { run: createTerminalCheckout(deps), calls, checks: () => checks };
}
test('native success alone never marks a booking paid or clears recovery', async () => {
  const f = fixture();
  assert.equal((await f.run(attempt)).status, 'pending');
  assert.deepEqual(f.calls, ['reserve', 'begin', 'reconcile', 'collect', 'reconcile']);
});
test('server-confirmed replay does not ask for another tap', async () => {
  const f = fixture({ reconcile: async () => ({ status: 'paid', paymentId: 'payment' }) });
  assert.equal((await f.run(attempt)).paymentId, 'payment');
  assert.deepEqual(f.calls, ['reserve', 'begin', 'acknowledge']);
});
test('scope changes after every async boundary stop further work', async () => {
  for (let stop = 2; stop <= 5; stop++) {
    let n = 0;
    const f = fixture({ assertCurrent: () => { if (++n === stop) throw Error('scope changed'); } });
    await assert.rejects(f.run(attempt), /scope changed/);
    assert.equal(f.calls.includes('acknowledge'), false);
  }
});
test('stored attempt from a different account is rejected before network', async () => {
  const f = fixture({ reserve: async a => ({ ...a, actorId: 'other' }) });
  await assert.rejects(f.run(attempt), /TERMINAL_SCOPE_CHANGED/);
  assert.deepEqual(f.calls, []);
});
test('double taps are blocked while the first operation is in progress', async () => {
  let resolve;
  const wait = new Promise(r => { resolve = r; });
  const f = fixture({ reserve: async a => { await wait; return a; } });
  const first = f.run(attempt);
  await assert.rejects(f.run(attempt), /TERMINAL_CHECKOUT_BUSY/);
  resolve(); await first;
});
test('lost confirmation response keeps the operation unacknowledged', async () => {
  const f = fixture({ collectAndConfirm: async () => { throw Error('connection lost'); } });
  await assert.rejects(f.run(attempt), /connection lost/);
  assert.equal(f.calls.includes('acknowledge'), false);
});
test('SDK adapter retrieves and resumes the same intent without recollecting a confirmed card', async () => {
  for (const status of ['requiresConfirmation', 'succeeded', 'processing', 'requiresCapture']) {
    let confirms = 0;
    await collectTerminalIntent({
      retrievePaymentIntent: async () => ({ paymentIntent: { id: intent.id, status } }),
      collectPaymentMethod: async () => { throw Error('must not collect'); },
      confirmPaymentIntent: async () => { confirms++; return {}; },
    }, intent, () => {});
    assert.equal(confirms, status === 'requiresConfirmation' ? 1 : 0);
  }
});
test('SDK adapter refuses mismatched intents and stops after cancellation', async () => {
  await assert.rejects(collectTerminalIntent({ retrievePaymentIntent: async () => ({ paymentIntent: { id: 'wrong' } }) }, intent, () => {}), /TERMINAL_INTENT_MISMATCH/);
  let confirmed = false;
  await assert.rejects(collectTerminalIntent({
    retrievePaymentIntent: async () => ({ paymentIntent: { id: intent.id, status: 'requiresPaymentMethod' } }),
    collectPaymentMethod: async () => ({ error: Error('cancelled') }),
    confirmPaymentIntent: async () => { confirmed = true; return {}; },
  }, intent, () => {}), /cancelled/);
  assert.equal(confirmed, false);
});

test('Android permission refusal stops reader setup even though the result is truthy', async () => {
  await assert.rejects(requireTerminalPermissions(async () => ({ error: { location: 'denied' } })), /TERMINAL_PERMISSIONS_REQUIRED/);
  await requireTerminalPermissions(async () => ({ error: null }));
  await assert.rejects(requireTerminalPermissions(async () => { throw Error('permission request failed'); }), /permission request failed/);
});

test('changing workspace clears cached reader credentials and stops on clearing errors', async () => {
 const calls=[];
 await resetTerminalAccount({disconnectReader:async()=>{calls.push('disconnect');return {error:'not connected'};},clearCachedCredentials:async()=>{calls.push('clear');return {};}});
 assert.deepEqual(calls,['disconnect','clear']);
 await assert.rejects(resetTerminalAccount({disconnectReader:async()=>({}),clearCachedCredentials:async()=>({error:Error('still connected')})}),/still connected/);
});

const { cleanupTerminalReader, terminalMountEffect } = load('../src/lib/terminal/lifecycle.ts');
test('failed reader cleanup still disconnects, clears credentials and releases the checkout', async()=>{
 for(const failure of ['cancel','disconnect','clear']) {
  const calls=[];
  const step=name=>async()=>{calls.push(name);if(name===failure)throw Error(name);};
  await assert.rejects(cleanupTerminalReader({isInitialized:true,cancelCollectPaymentMethod:step('cancel'),disconnectReader:step('disconnect'),clearCachedCredentials:step('clear')},()=>calls.push('release')));
  assert.deepEqual(calls,['cancel','disconnect','clear','release']);
 }
});
test('effect replay keeps checkout alive and does not release its reader lock',async()=>{
 const live={current:true};let cleanups=0;
 const dispose=terminalMountEffect(live,async()=>{cleanups++;});dispose();
 const realDispose=terminalMountEffect(live,async()=>{cleanups++;});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(live.current,true);assert.equal(cleanups,0);
 realDispose();assert.equal(live.current,false);
 await new Promise(resolve=>setImmediate(resolve));assert.equal(cleanups,1);
});
test('reader lock stays held until asynchronous cleanup finishes',async()=>{
 let finish;let released=false;const wait=new Promise(resolve=>{finish=resolve;});
 const work=cleanupTerminalReader({isInitialized:true,cancelCollectPaymentMethod:async()=>{},disconnectReader:async()=>{},clearCachedCredentials:()=>wait},()=>{released=true;});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(released,false);finish();await work;assert.equal(released,true);
});

test('immediate unmount after effect replay cleans up only the latest mount',async()=>{
 const live={current:true};let count=0;
 terminalMountEffect(live,async()=>{count++;})();
 terminalMountEffect(live,async()=>{count++;})();
 await new Promise(resolve=>setImmediate(resolve));assert.equal(count,1);
});


test('stop-reading is available only during collection, including errors and thrown failures', async () => {
  for (const outcome of ['success', 'error', 'throw']) {
    let collecting = false;
    const phases = [];
    const sdk = {
      retrievePaymentIntent: async () => {
        assert.equal(collecting, false);
        return { paymentIntent: { id: intent.id, status: 'requiresPaymentMethod' } };
      },
      collectPaymentMethod: async () => {
        assert.equal(collecting, true);
        if (outcome === 'throw') throw Error('reader disconnected');
        if (outcome === 'error') return { error: Error('cancelled') };
        return { paymentIntent: { id: intent.id, status: 'requiresConfirmation' } };
      },
      confirmPaymentIntent: async () => {
        assert.equal(collecting, false);
        return {};
      },
    };
    const work = collectTerminalIntent(sdk, intent, () => {}, value => {
      collecting = value;
      phases.push(value);
    });
    if (outcome === 'success') await work;
    else await assert.rejects(work);
    assert.deepEqual(phases, [true, false]);
    assert.equal(collecting, false);
  }
});

const moneyHelpers=load('../src/lib/money.ts');
const {terminalTipPreview}=load('../src/lib/terminal/tipping.ts',()=>moneyHelpers);
const tipQuote={subtotal_cents:4500,tax_cents:400,tip_cents:0,total_cents:4900,tips_allowed:true,tip_editable:true};
test('Terminal tip preview separates subtotal, tax and tip and requires review after a change',()=>{
 const preview=terminalTipPreview(tipQuote,'9.00');
 assert.equal(preview.tip,900);assert.equal(preview.total,5800);assert.equal(preview.changed,true);assert.equal(preview.valid,true);
 assert.equal(terminalTipPreview({...tipQuote,tip_cents:900,total_cents:5800},'9.00').changed,false);
 for(const value of ['-1','1e2','1.001','46',''])assert.equal(terminalTipPreview(tipQuote,value).valid,false);
});
test('resumed locked quotes ignore unsaved tip drafts and preserve their reviewed total',()=>{
 const p=terminalTipPreview({...tipQuote,tip_cents:900,total_cents:5800,tip_editable:false},'0');
 assert.equal(p.tip,900);assert.equal(p.total,5800);assert.equal(p.changed,false);
 assert.equal(terminalTipPreview({...tipQuote,tips_allowed:false},'9').tip,0);
});

const {terminalQuoteMatchesSelection}=load('../src/lib/terminal/tipping.ts',()=>moneyHelpers);
test('Pay can proceed after tip validation only for the displayed amount, currency and tip',()=>{
 const q={...tipQuote,status:'PROCESSING',currency:'USD',tip_cents:900,total_cents:5800};
 assert.equal(terminalQuoteMatchesSelection(q,5800,900,'USD'),true);
 for(const changed of [{total_cents:5801},{tip_cents:800},{currency:'EUR'},{status:'CANCELLED'},{status:'PAID'}]){
  assert.equal(terminalQuoteMatchesSelection({...q,...changed},5800,900,'USD'),false);
 }
});
