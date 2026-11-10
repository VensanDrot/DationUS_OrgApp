import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(){
 let cursor=0,posts=0,resolve,reject;const state=[],refs=[];const user={id:'u',legal:{acceptance_required:true}};
 const q={data:[{version:'terms1',title:'Terms',summary:'Summary',sections:[]},{version:'privacy1',title:'Privacy',summary:'Summary',sections:[]}],isError:false,isFetching:false,error:null,refetch:async()=>{q.isError=false;q.error=null}};
 const session={user};const useSession=Object.assign(f=>f(session),{getState:()=>session,setState:v=>Object.assign(session,v)});
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=cursor++;if(!(i in state))state[i]=v;return[state[i],v=>state[i]=v]},useRef:v=>{const i=cursor++;return refs[i]??=( {current:v})}},'expo-router':{useLocalSearchParams:()=>({}),Redirect:'Redirect'},'@tanstack/react-query':{useQuery:()=>q},'../lib/session':{useSession,errorText:()=> 'Save failed',api:{post:()=>{posts++;return new Promise((yes,no)=>{resolve=yes;reject=no})}}},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},'../lib/pendingInvite':{usePendingInvite:f=>f({token:null})},'../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{danger:'red'}})}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/legal-acceptance.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const render=()=>{cursor=0;return nodes(exports.default())};return{q,render,get posts(){return posts},resolve:()=>resolve({data:{acceptance_required:false}}),reject:()=>reject(Error('failed'))};
}
const checkbox=t=>t.find(n=>n.type==='CheckField');const submit=t=>t.find(n=>n.props.label==='Accept and continue');
test('legal consent is bound to displayed versions and blocked during failed or pending reads',async()=>{
 const f=fixture();let t=f.render();assert.equal(submit(t).props.disabled,true);checkbox(t).props.onChange(true);t=f.render();assert.equal(submit(t).props.disabled,false);
 for(const key of ['isError','isFetching']){f.q[key]=true;t=f.render();assert.equal(checkbox(t).props.disabled,true);assert.equal(submit(t).props.disabled,true);await submit(t).props.onPress();assert.equal(f.posts,0);f.q[key]=false}
 f.q.data[0]={...f.q.data[0],version:'terms2'};t=f.render();assert.equal(checkbox(t).props.value,false);assert.equal(submit(t).props.disabled,true);
});
test('legal acceptance rejects duplicate submits and requires renewed consent after failure',async()=>{
 const f=fixture();checkbox(f.render()).props.onChange(true);const action=submit(f.render()).props.onPress;const pending=action();void action();assert.equal(f.posts,1);assert.equal(checkbox(f.render()).props.disabled,true);f.reject();await pending;
 const t=f.render();assert.equal(checkbox(t).props.value,false);assert.equal(submit(t).props.disabled,true);assert.ok(t.some(n=>n.props.accessibilityRole==='alert'&&n.props.style.color==='red'));
});
