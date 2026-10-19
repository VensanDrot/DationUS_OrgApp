import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('branch worker price uses the viewed branch even for an all-branch assignment, and excludes other branches',()=>{
 let index=0;const states=[];
 const org={id:'org',branch_scope:null},user={id:'user'};
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=v]},useRef:v=>({current:v})},
 '../design/theme':{useTheme:()=>({colors:{}})},'../lib/i18n':{useT:()=>s=>s},
 '../lib/organizations':{useOrganization:f=>f({organization:org}),permits:()=>true},'../lib/session':{useSession:f=>f({user})},
 '@tanstack/react-query':{useQueryClient:()=>({})},'../hooks/useUnsavedChanges':{useUnsavedChanges(){}},'../lib/unsavedChanges':{requestLeave:f=>f()}
 };
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ServiceAssignments.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,p)=>p})});
 const worker=(id,branch_id)=>({id,worker_id:id,branch_id,is_active:true,worker:{is_active:true,user:{first_name:id,last_name:'Worker'}}});
 const service={id:'service',branch_services:[{id:'attachment',branch_id:'viewed',is_active:true,branch:{id:'viewed',is_active:true}}],service_workers:[worker('global',null),worker('local','viewed'),worker('other','elsewhere')]};
 const render=()=>{index=0;return nodes(exports.ServiceAssignments({service,branchId:'viewed',reload:async()=>{}}))};
 let n=render();n.find(x=>x.type==='Tabs').props.onChange('workers');n=render();
 const prices=n.filter(x=>x.type==='AssignmentPaymentFields');
 assert.deepEqual(prices.map(x=>[x.props.workerId,x.props.branchId]),[['global','viewed'],['local','viewed']]);
 const removals=n.filter(x=>x.type==='AssignmentEditor'&&x.props.controls==='remove');assert.equal(removals.length,2);
 assert.equal(n.some(x=>x.type==='AssignmentEditor'&&x.props.worker?.id==='other'),false);
});
