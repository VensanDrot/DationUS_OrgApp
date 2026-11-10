import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const nodes=v=>Array.isArray(v)?v.flatMap(nodes):v?.props?[v,...nodes(v.props.children)]:[];
function fixture(){
 const state=[],refs=[],cleanup=[],writes=[],calls=[];let si=0,ri=0,started=false,resolve,reject;
 const jsx=(type,props)=>({type,props});
 const deps={react:{useState:v=>{const i=si++;if(!(i in state))state[i]=v;return[state[i],v=>{state[i]=v;writes.push(i);}];},useRef:v=>refs[ri++]??(refs[ri-1]={current:v}),useEffect:fn=>{if(!started)cleanup.push(fn());}},'react/jsx-runtime':{jsx,jsxs:jsx},'../lib/i18n':{useT:()=>x=>x},'../design/theme':{useTheme:()=>({colors:{}})},'../lib/session':{api:{post:(path,body)=>{calls.push({path,body});return new Promise((yes,no)=>{resolve=yes;reject=no;});}},errorText:()=> 'Error'}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/forgot-password.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const render=()=>{si=ri=0;const tree=nodes(exports.default());started=true;return tree;};
 const fill=(label,value)=>render().find(n=>n.props.label===label).props.onChangeText(value);
 const submit=()=>render().find(n=>['Send reset code','Verify code','Reset password'].includes(n.props.label)).props.onPress();
 return{render,fill,submit,calls,writes,resolve:data=>resolve({data}),reject:()=>reject(Error('offline')),unmount:()=>cleanup.forEach(fn=>fn?.())};
}
for(const stage of ['request','verify','reset'])for(const outcome of ['success','failure'])test(`native recovery ignores late ${stage} ${outcome} after unmount`,async()=>{
 const f=fixture();f.fill('Email address','qa@example.test');
 if(stage!=='request'){const p=f.submit();f.resolve({challenge:'challenge'});await p;f.fill('Reset code','123456');}
 if(stage==='reset'){const p=f.submit();f.resolve({reset_token:'proof'});await p;f.fill('New password','password-only');f.fill('Confirm new password','password-only');}
 const p=f.submit();f.unmount();const count=f.writes.length;
 if(outcome==='success')f.resolve({challenge:'late',reset_token:'late'});else f.reject();await p;assert.equal(f.writes.length,count);
});
test('native recovery prevents duplicate requests and allows retry after failure',async()=>{const f=fixture();f.fill('Email address','qa@example.test');const p=f.submit();await f.submit();assert.equal(f.calls.length,1);f.reject();await p;const retry=f.submit();assert.equal(f.calls.length,2);f.resolve({challenge:'new'});await retry;assert.ok(f.render().some(n=>n.type==='OtpInput'));});
