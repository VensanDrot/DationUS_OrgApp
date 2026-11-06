import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
class LocalValidationError extends Error {}
function fixture(kind,failRead) {
 const org={id:'org',branch_scope:null},user={id:'user'};
 const branch={id:'attachment',branch_id:'branch',is_active:true};
 const service={id:'service',name:'Service',base_currency:'USD',base_price_cents:2000,branch_services:[branch],service_workers:[]};
 const failure=new Error('offline');let writes=0,write;
 const api={get:async()=>{if(failRead)throw failure;return {data:kind==='price'?[]:service};},
  post:async()=>{writes++;throw failure;},patch:async()=>{writes++;throw failure;},delete:async()=>{writes++;throw failure;}};
 const useOrganization=fn=>fn({organization:org});useOrganization.getState=()=>({organization:org,mode:'management'});
 const useSession=fn=>fn({user});useSession.getState=()=>({user});
 const deps={
  react:{useState:v=>[typeof v==='function'?v():v,()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},
  'react-native':{View:'View',useWindowDimensions:()=>({fontScale:1})},
  '../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{}})},
  '../lib/organizations':{useOrganization,permits:()=>true},
  '../lib/session':{api,useSession,errorText:e=>e.message},
  '../lib/validationError':{LocalValidationError},
  '../lib/assignmentForm':{assignmentDraft:()=>({}),assignmentPayload:()=>({})},
  '../lib/assignmentPrice':{activeAssignmentPrice:()=>undefined},
  '../lib/money':{parseUsd:()=>2000},
  '../hooks/useNow':{useNow:()=>0},'../hooks/useUnsavedChanges':{useUnsavedChanges(){}},
  '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({org,user,allowed:true,busy:false,uncertain:false,run:fn=>{write=fn;return Promise.resolve();}})},
  '@tanstack/react-query':{useQuery:()=>({data:[],isPending:false})},
 };
 const file=kind==='settings'?'AssignmentSettings':kind==='price'?'AssignmentPaymentFields':'ServiceBranches';
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync(`src/components/${file}.tsx`,'utf8')+(kind==='price'?'\nexports.InlinePrice=InlinePrice;':''),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}
 }).outputText,{exports,Intl,Date,require:key=>deps[key]??new Proxy({},{get:(_,k)=>k})});
 if(kind==='lifecycle') {
  const form=exports.renderBranchLifecycle({service,target:{branch:{id:'branch'},action:'deactivate',attachment:branch},org,userId:user.id,t:s=>s,colors:{},onClose(){}});
  write=()=>form.props.write({reason:'Test change'});
 } else {
  const tree=kind==='settings'?exports.AssignmentSettings({service,branch}):exports.InlinePrice({service,branchId:'branch',disabled:false});
  nodes(tree).find(n=>n.type==='Button'&&n.props.label===(kind==='settings'?'Save branch settings':'Apply branch price')).props.onPress();
 }
 return {write,failure,get writes(){return writes;}};
}
for(const kind of ['settings','price','lifecycle']) {
 test(`${kind}: failed safety read is retryable and sends no mutation`,async()=>{
  const f=fixture(kind,true);await assert.rejects(f.write(),LocalValidationError);assert.equal(f.writes,0);
 });
 test(`${kind}: a lost mutation response remains uncertain`,async()=>{
  const f=fixture(kind,false);await assert.rejects(f.write(),e=>e===f.failure&&!(e instanceof LocalValidationError));assert.equal(f.writes,1);
 });
}
