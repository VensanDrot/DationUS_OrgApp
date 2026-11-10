import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const flush = () => new Promise(r => setImmediate(r));
const deferred = () => { let resolve; const promise = new Promise(r => resolve = r); return {promise, resolve}; };
const jsx = (type, props) => ({type, props});
const nodes = n => Array.isArray(n) ? n.flatMap(nodes) : n?.props ? [n, ...nodes(n.props.children)] : [];
const payload = {amount_cents:1000,tip_cents:0,method:'CASH',allocation:'SERVICE',idempotency_key:'cb14a3c6-a3b8-42ed-a847-089dfd65a2ff'};
function fixture({worker=false, completed=false, total=1000, paymentLink, embedded=false, pristine=false, onRevealAction, initialAction='record'}={}) {
  const session={user:{id:'alice'}};
  const organization={id:'org',branch_scope:null,role:{name:'MEMBER'},effective_permissions:['RECORD_PAYMENT']};
  const workerOrganization={id:'org',worker_id:'worker',permissions:['RECORD_OWN_PAYMENT'],branches:[{id:'branch'}]};
  const access={organization,workerOrganization,mode:worker?'worker':'management'};
  const events=[],hooks=[],effects=[];let cursor=0,stored=(completed||pristine)?null:JSON.stringify(payload),storageWait,postWait,postError;
  const react={
    useState:init=>{const i=cursor++;hooks[i]??={value:typeof init==='function'?init():init};return[hooks[i].value,v=>hooks[i].value=typeof v==='function'?v(hooks[i].value):v];},
    useRef:init=>{const i=cursor++;hooks[i]??={current:init};return hooks[i];},
    useEffect:(fn,deps)=>{const i=cursor++;const old=hooks[i];if(!old||deps.some((v,j)=>v!==old.deps[j])){hooks[i]={deps};effects.push(()=>{old?.cleanup?.();hooks[i].cleanup=fn();});}},
  };
  const ledger={data:{items:[],summary:{paidCents:0,paymentStatus:'UNPAID'},cancellation_fee_summary:{paidCents:0},manual_payment_fee_default:{mode:'UNKNOWN'}},isPending:false,isSuccess:true,refetch:async()=>{events.push(['ledger']);return{};}};
  const operations={data:completed?[{idempotency_key:payload.idempotency_key,status:'COMPLETED',request_payload:payload}]:[],isPending:false,isSuccess:true,refetch:async()=>{events.push(['operations']);return{};}};
  const useOrganization=Object.assign(f=>f?f(access):access,{getState:()=>access});
  const deps={react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},
    '../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../lib/i18n':{useT:()=>s=>s,translate:s=>s},
    '../lib/preferences':{usePreferences:f=>f({locale:'en'})},
    '../lib/organizations':{useOrganization,permits:(o,p)=>p.every(x=>o.effective_permissions.includes(x))},
    '../lib/session':{useSession:Object.assign(f=>f(session),{getState:()=>session}),errorText:e=>e.message,api:{post:async(url,body)=>{events.push(['post',url,body,session.user?.id]);if(postWait)await postWait;if(postError)throw postError;return{data:{}};}}},
    '@tanstack/react-query':{useQuery:q=>q.queryKey.includes('payment-ledger')?ledger:operations,useQueryClient:()=>({invalidateQueries:async()=>events.push(['invalidate'])})},
    '../hooks/useUnsavedChanges':{useUnsavedChanges:()=>{}},'../lib/toast':{showSuccess:()=>events.push(['success'])},
    'expo-secure-store':{getItemAsync:async()=>stored,setItemAsync:async(k,v)=>{stored=v;events.push(['store',k]);if(storageWait)await storageWait;},deleteItemAsync:async()=>{stored=null;events.push(['delete']);}},
  };
  function load(path){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??(['../lib/manualPayment','../lib/cashCollection','./money'].includes(k)?load('src/lib/'+k.split('/').at(-1)+'.ts'):new Proxy({},{get:(_,p)=>p}))});return exports;}
  const {Payments}=load('src/components/Payments.tsx');
  const render=()=>{cursor=0;const tree=Payments({id:'booking',worker,booking:{customer:{cards:[]},id:'booking',branch_id:'branch',status:'CONFIRMED',total_cents:total,class_coverage_cents:0,currency:'USD',tips_allowed_snapshot:true},onBack:()=>{},onRefreshBooking:()=>events.push(['booking']),initialAction,paymentLink,embedded,onRevealAction});effects.splice(0).forEach(f=>f());return nodes(tree);};
  const press=label=>render().find(n=>n.type==='Button'&&n.props.label===label).props.onPress();
  return {render,press,events,session,access,getStored:()=>stored,waitStorage:p=>storageWait=p,waitPost:p=>postWait=p,failPost:e=>postError=e,unmount:()=>hooks.forEach(h=>h.cleanup?.())};
}
test('manual payment does not post under a changed actor or access after awaiting retry storage',async()=>{
  for(const worker of [false,true]) for(const change of [f=>f.session.user={id:'bob'},f=>f.session.user=null,f=>f.access.mode=worker?'management':'worker',f=>{if(worker)f.access.workerOrganization={...f.access.workerOrganization,worker_id:'replacement'};else f.access.organization={...f.access.organization,id:'other'};},f=>{if(worker)f.access.workerOrganization.permissions=[];else f.access.organization.effective_permissions=[];},f=>{if(worker)f.access.workerOrganization.branches=[];else f.access.organization.branch_scope=[];}]){
    const f=fixture({worker});f.render();await flush();const wait=deferred();f.waitStorage(wait.promise);f.press('Retry same payment');await flush();change(f);wait.resolve();await flush();
    assert.equal(f.events.filter(e=>e[0]==='post').length,0);
    assert.deepEqual(JSON.parse(f.getStored()),payload);
  }
});
test('unmounted manual payment keeps recovery and cannot send the stored request',async()=>{
  const f=fixture();f.render();await flush();const wait=deferred();f.waitStorage(wait.promise);f.press('Retry same payment');await flush();f.unmount();wait.resolve();await flush();
  assert.equal(f.events.filter(e=>e[0]==='post').length,0);assert.deepEqual(JSON.parse(f.getStored()),payload);
});
test('a response arriving after workspace change cannot acknowledge or clear the original recovery',async()=>{
  const f=fixture();f.render();await flush();const wait=deferred();f.waitPost(wait.promise);f.press('Retry same payment');await flush();f.access.organization={...f.access.organization,id:'other'};wait.resolve();await flush();
  assert.equal(f.events.filter(e=>e[0]==='post').length,1);assert.ok(f.getStored());assert.equal(f.events.some(e=>e[0]==='success'||e[0]==='booking'),false);
});
test('completed payment acknowledgement rechecks the actor at the time of the tap',async()=>{
  const f=fixture({completed:true});f.render();await flush();const button=f.render().find(n=>n.type==='Button'&&n.props.label==='Acknowledge recorded payment');f.session.user={id:'bob'};button.props.onPress();await flush();
  assert.equal(f.events.filter(e=>e[0]==='post').length,0);
});
test('valid management and worker retries keep their original key and only post once',async()=>{
  for(const worker of [false,true]){const f=fixture({worker});f.render();await flush();f.press('Retry same payment');f.press('Retry same payment');await flush();
    const posts=f.events.filter(e=>e[0]==='post');assert.equal(posts.length,2);assert.deepEqual(JSON.parse(JSON.stringify(posts[0][2])),payload);assert.ok(posts[0][1].startsWith(worker?'/worker/org/':'/orgs/org/'));assert.match(posts[1][1],/acknowledge$/);assert.equal(f.getStored(),null);assert.ok(f.events.some(e=>e[0]==='success'));
  }
});
test('lost payment responses retain the exact key and payload for safe retry',async()=>{
  const f=fixture();f.render();await flush();f.failPost(new Error('network lost'));f.press('Retry same payment');await flush();assert.deepEqual(JSON.parse(f.getStored()),payload);assert.equal(f.events.filter(e=>e[0]==='post').length,1);
});

test('zero balance hides new payment requests but preserves link recovery access',()=>{
 let blocked=false;
 const f=fixture({total:0,paymentLink:(_disabled,_busy,onBlocked)=>{onBlocked(blocked);return null;}});
 f.render();assert.equal(f.render().some(n=>n.props.label==='Request payment'),false);
 assert.ok(f.render().some(n=>n.props.children==='No online payment is currently due.'));
 blocked=true;f.render();assert.ok(f.render().some(n=>n.props.label==='Request payment'));
 const due=fixture({total:1000,paymentLink:(_disabled,_busy,onBlocked)=>{onBlocked(false);return null;}});
 due.render();assert.ok(due.render().some(n=>n.props.label==='Request payment'));
});


test('standalone payment actions reveal their form after layout and on repeat taps', async () => {
  const f=fixture({pristine:true,initialAction:'history',paymentLink:()=>null});
  f.render();await flush();
  const layout=()=>f.render().find(n=>n.type==='View'&&typeof n.props.onLayout==='function');
  layout().props.onLayout({nativeEvent:{layout:{y:750}}});
  f.press('Record payment');
  layout().props.onLayout({nativeEvent:{layout:{y:760}}});
  let screen=f.render().find(n=>n.type==='Screen');
  assert.equal(screen.props.scrollTarget.y,748);
  const key=screen.props.scrollTarget.key;
  f.press('Record payment');
  screen=f.render().find(n=>n.type==='Screen');
  assert.ok(screen.props.scrollTarget.key>key);
  f.press('Request payment');
  layout().props.onLayout({nativeEvent:{layout:{y:740}}});
  assert.equal(f.render().find(n=>n.type==='Screen').props.scrollTarget.y,728);
  assert.equal(f.events.filter(e=>e[0]==='post').length,0);
});
test('embedded payment actions never pass local scroll offsets to their enclosing view', async () => {
  const f=fixture({pristine:true,embedded:true,initialAction:'history'});
  f.render();await flush();f.press('Record payment');
  const tree=f.render();
  tree.find(n=>n.type==='View'&&typeof n.props.onLayout==='function').props.onLayout({nativeEvent:{layout:{y:300}}});
  assert.equal(f.render().some(n=>n.props.scrollTarget!==undefined),false);
});


test('embedded actions reveal the actual native section to their owning scroll container', async () => {
  const targets=[];
  const f=fixture({pristine:true,embedded:true,initialAction:'history',onRevealAction:target=>targets.push(target)});
  f.render();await flush();
  const section=()=>f.render().find(n=>n.type==='View'&&typeof n.props.onLayout==='function');
  const nativeView={measureLayout:()=>{}};
  section().props.ref.current=nativeView;
  f.press('Record payment');
  section().props.onLayout({nativeEvent:{layout:{y:40}}});
  assert.equal(targets.length,2);
  assert.ok(targets.every(target=>target===nativeView));
  assert.equal(section().props.collapsable,false);
  assert.equal(f.render().some(n=>n.props.scrollTarget!==undefined),false);
  assert.equal(f.events.filter(e=>e[0]==='post').length,0);
});

 test('financial activity disables payment-link navigation and direct action callbacks',async()=>{
 const f=fixture({pristine:true,initialAction:'history',paymentLink:()=>null});f.render();await flush();
 f.render().find(n=>n.type==='BookingFinancialActions').props.onBusyChange(true);
 let t=f.render();assert.equal(t.find(n=>n.type==='Button'&&n.props.label==='Request payment').props.disabled,true);
 t.find(n=>n.type==='View'&&typeof n.props.onLayout==='function').props.onLayout({nativeEvent:{layout:{y:500}}});
 f.press('Request payment');assert.equal(f.render().find(n=>n.type==='Screen').props.scrollTarget,undefined);
 f.render().find(n=>n.type==='BookingFinancialActions').props.onBusyChange(false);t=f.render();assert.equal(t.find(n=>n.type==='Button'&&n.props.label==='Request payment').props.disabled,false);
 });
