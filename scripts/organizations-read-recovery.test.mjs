import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
function fixture(){
 const org={id:'org'};const user={id:'user',legal:{acceptance_required:false}};let applied=0,retries=0;
 const access={organization:org,workerOrganization:null,mode:'management',setAccess:()=>applied++,openAvailable:()=>{}};
 const useOrganization=Object.assign(()=>access,{getState:()=>access});
 const q={data:{orgs:[org],worker_orgs:[]},error:null,isPending:false,refetch:async()=>retries++};
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useEffect:f=>f()},'expo-router':{Redirect:'Redirect',router:{push:()=>{}}},'@tanstack/react-query':{useQuery:()=>q},'../lib/session':{useSession:f=>f({user}),errorText:()=> 'Read failed'},'../lib/organizations':{useOrganization},'../lib/i18n':{useT:()=>s=>s}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/organizations.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return{q,render:()=>exports.default(),get applied(){return applied},get retries(){return retries}};
}
test('failed cached workspace reads do not reapply access or redirect before retry succeeds',async()=>{
 const f=fixture();for(const status of [503,403]){f.q.error={response:{status}};const tree=f.render();assert.equal(tree.type,'Screen');assert.equal(tree.props.children.type,'ErrorState');assert.equal(f.applied,0);await tree.props.children.props.onRetry()}
 assert.equal(f.retries,2);f.q.error=null;const tree=f.render();assert.equal(tree.type,'Redirect');assert.equal(tree.props.href,'/home');assert.equal(f.applied,1);
});
