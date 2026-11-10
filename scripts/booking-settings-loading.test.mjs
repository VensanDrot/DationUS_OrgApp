import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : [];
test('booking defaults wait for Stripe status and distinguish disconnected from failed loading', () => {
  let status = {isPending:true}; let retries = 0;
  const dependencies = {
    './SettingsReadContext':{useSettingsRead:()=>null,useSettingsMutation:()=>({isPending:false,isLocked:false})},
    'react/jsx-runtime': {jsx, jsxs:jsx},
    react:{useState:initial=>[initial,()=>{}]},
    '@tanstack/react-query':{useQuery:()=>({...status,refetch:()=>{retries++;}}),useMutation:()=>({isPending:false}),useQueryClient:()=>({})},
    '../design/theme':{useTheme:()=>({colors:{}})},
    '../lib/i18n':{useT:()=>s=>s},
    '../hooks/useUnsavedChanges':{useUnsavedChanges(){}},
    '../lib/money':{parseUsd:()=>2500},
    '../lib/session':{errorText:()=> 'Connection failed'},
  };
  const exports={};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/components/SettingsForms.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:key=>dependencies[key]??new Proxy({},{get:(_,prop)=>prop})});
  const render=()=>exports.BookingDefaults({org:{id:'org',public_booking_enabled:true,customer_online_payments_enabled:true,customer_payment_policy:{mode:'CUSTOMER_CHOICE',hold_minutes:35,deposit:null}}});
  assert.equal(render().type,'LoadingState');
  status={isPending:false,data:{status:'CONNECTED'}};
  assert.equal(nodes(render()).some(n=>n.props.children==='Connect Stripe before enabling online payment.'),false);
  status={isPending:false,data:{status:'NOT_CONNECTED'}};
  assert.equal(nodes(render()).some(n=>n.props.children==='Connect Stripe before enabling online payment.'),true);
  status={isPending:false,isError:true,error:new Error('offline')};
  const error=render();assert.equal(error.type,'ErrorState');error.props.onRetry();assert.equal(retries,1);
});
