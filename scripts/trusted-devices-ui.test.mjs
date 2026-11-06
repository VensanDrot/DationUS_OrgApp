import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
function fixture({serverFails=false}={}) {
 let slots=[],cursor=0,refetches=0,cleanups=0,requests=0;
 let items=[{id:'device',current:true,expires_at:'2030-01-01',device_name:'Desktop'}];
 const jsx=(type,props)=>({type,props});
 const react={useState:v=>{const i=cursor++;if(!(i in slots))slots[i]=v;return [slots[i],v=>{slots[i]=v}]},useRef:v=>{const i=cursor++;if(!(i in slots))slots[i]={current:v};return slots[i]}};
 const deps={react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},'../lib/i18n':{useT:()=>s=>s},'./ui':{Card:'Card',Label:'Label',Muted:'Muted',Button:'Button'},'../lib/session':{useSession:{getState:()=>({user:{id:'u'}})},api:{delete:async()=>{requests++;if(serverFails)throw Error('Server rejected')}},errorText:e=>e.message},'../lib/trustedDeviceVault':{readDeviceTrust:async()=>null,clearDeviceTrust:async()=>{cleanups++;throw Error('Keychain locked')}},'@tanstack/react-query':{useQuery:()=>({data:{items},isPending:false,isError:false,refetch:async()=>{refetches++;items=[]}})}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/TrustedDevices.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:n=>{assert.ok(n in deps,n);return deps[n]}});
 function render(){cursor=0;return exports.TrustedDevices({userId:'u'})}
 function nodes(x){if(!x)return [];if(Array.isArray(x))return x.flatMap(nodes);if(typeof x!=='object')return [x];return [x,...nodes(x.props?.children)]}
 async function remove(){nodes(render()).find(x=>x.props?.label==='Remove trust').props.onPress();nodes(render()).find(x=>x.props?.label==='Remove trust').props.onPress();await new Promise(r=>setImmediate(r))}
 return {remove,values:()=>({refetches,cleanups,requests}),nodes:()=>nodes(render())};
}
test('successful server revocation refreshes the list despite keychain cleanup failure',async()=>{
 const f=fixture();await f.remove();assert.deepEqual(f.values(),{refetches:1,cleanups:1,requests:1});assert.ok(f.nodes().includes('No trusted devices'));assert.ok(!f.nodes().includes('Keychain locked'));
});
test('failed server revocation stays visible and never clears local trust',async()=>{
 const f=fixture({serverFails:true});await f.remove();assert.deepEqual(f.values(),{refetches:0,cleanups:0,requests:1});assert.ok(f.nodes().includes('Server rejected'));assert.ok(!f.nodes().includes('No trusted devices'));
});
