import normalizeColor from "@react-native/normalize-colors";
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(file,extra=''){
 let cursor=0;const states=[],writes=[],dismisses=[],routes=[],org={id:'org',branch_scope:null},user={id:'user'};
 const category={id:'cat',name:'Category',sort_order:0},query={data:[category],refetch:()=>{query.error=undefined;}};
 const action={org,user,run:async fn=>fn()},api={delete:async(...a)=>writes.push(a),post:async(...a)=>writes.push(a)};
 const deps={'expo-router':{router:{push:path=>routes.push(path)}},axios:{create:()=>({}),isAxiosError:e=>!!e?.isAxiosError},react:{useEffect(){},useState:init=>{const i=cursor++;if(!(i in states))states[i]=typeof init==='function'?init():init;return[states[i],value=>states[i]=typeof value==='function'?value(states[i]):value];}},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{processColor:normalizeColor,View:'View',Pressable:'Pressable'},'@tanstack/react-query':{useQuery:()=>query},'../hooks/usePaginatedQuery':{usePaginatedQuery:()=>query},'../lib/session':{api,errorText:e=>e.message,useSession:Object.assign(fn=>fn({user}),{getState:()=>({user})})},'../lib/organizations':{useOrganization:Object.assign(fn=>fn({organization:org}),{getState:()=>({organization:org,mode:'management'})}),permits:()=>true},'../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},'../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},'../lib/i18n':{useT:()=>s=>s},'../design/theme':{fonts:{},useTheme:()=>({colors:{}})},'../lib/validationError':{LocalValidationError:Error}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 return {exports,query,category,writes,action,dismisses,routes,render:(fn,props={})=>{cursor=0;const tree=fn(props);return [...nodes(tree),...(typeof tree.props.children==='function'?nodes(tree.props.children(after=>dismisses.push(after))):[])];}};
}
test('category list keeps transient create draft mounted but suppresses forbidden editor',()=>{
 const f=fixture('src/app/categories.tsx','\nexport {Categories};');const render=()=>f.render(f.exports.Categories);
 render().find(n=>n.props.label==='New category').props.onPress();const before=render().find(n=>n.type?.name==='CategoryEditor');
 f.query.error=Error('Offline');let tree=render();const after=tree.find(n=>n.type?.name==='CategoryEditor');assert.equal(after.type,before.type);assert.equal(after.props.loadError,'Offline');assert.equal(tree.find(n=>n.props.label==='New category').props.disabled,true);
 for(const status of [401,403]){f.query.error={isAxiosError:true,response:{status},message:'Denied'};assert.equal(render().some(n=>n.type?.name==='CategoryEditor'),false);}
});
test('branch worker assignment retains selection with in-sheet retry and cannot submit while parent read failed',async()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {AssignWorker};'),props={branchId:'b',onClose(){}};let tree=f.render(f.exports.AssignWorker,props);
 tree.find(n=>n.type==='BranchWorkerPicker').props.onChange({id:'worker'});tree=f.render(f.exports.AssignWorker,props);tree.find(n=>n.props.label==='I confirm the details above.').props.onChange(true);
 props.loadError='Offline';props.retry=()=>{props.loadError=undefined;};tree=f.render(f.exports.AssignWorker,props);assert.equal(tree.find(n=>n.type==='BranchWorkerPicker').props.value.id,'worker');assert.equal(tree.find(n=>n.props.label==='Add').props.disabled,true);tree.find(n=>n.props.label==='Add').props.onPress();await Promise.resolve();assert.equal(f.writes.length,0);
 tree.find(n=>n.type==='ErrorState').props.onRetry();tree=f.render(f.exports.AssignWorker,props);assert.equal(tree.find(n=>n.props.label==='Add').props.disabled,false);assert.equal(tree.find(n=>n.type==='BranchWorkerPicker').props.value.id,'worker');
});
test('branch worker removal modal exposes retry and rejects direct removal while list read fails',()=>{
 const f=fixture('src/components/BranchTools.tsx'),props={branch:{id:'b',name:'Branch'},section:'workers'};f.query.data={items:[{id:'w',user:{first_name:'A',last_name:'Worker'}}]};let tree=f.render(f.exports.BranchTools,props);
 tree.find(n=>n.props.label==='Remove from branch').props.onPress();f.query.error=Error('Offline');tree=f.render(f.exports.BranchTools,props);const form=tree.find(n=>n.type==='FormSheet');assert.equal(form.props.disabled,true);assert.throws(()=>form.props.write(),/Offline/);assert.equal(f.writes.length,0);nodes(form.props.summary).find(n=>n.type==='ErrorState').props.onRetry();assert.equal(f.render(f.exports.BranchTools,props).find(n=>n.type==='FormSheet').props.disabled,false);
});

test('branch assignment Cancel remains available during failed reads but not pending or uncertain writes',()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {AssignWorker};'),props={branchId:'b',loadError:'Offline',onClose(){}};
 const cancel=()=>f.render(f.exports.AssignWorker,props).find(n=>n.props.label==='Cancel');
 assert.equal(!!cancel().props.disabled,false);cancel().props.onPress();assert.equal(f.dismisses.length,1);
 for(const state of ['busy','uncertain']){f.action[state]=true;assert.equal(cancel().props.disabled,true);cancel().props.onPress();assert.equal(f.dismisses.length,1);f.action[state]=false;}
 assert.equal(!!cancel().props.disabled,false);
});

test('branch inline descendants suppress inherited error duplication while retaining modal and record recovery',()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {BranchRecordPanel};');f.query.data={items:[]};
 const props={branch:{id:'b',name:'Branch'},section:'workers',loadError:'Parent offline',retry(){}};
 let tree=f.render(f.exports.BranchTools,props);assert.equal(tree.filter(n=>n.type==='ErrorState').length,0);assert.equal(tree.find(n=>n.props.label==='Assign worker').props.disabled,true);
 props.loadError=undefined;f.query.error=Error('Directory offline');assert.equal(f.render(f.exports.BranchTools,props).filter(n=>n.type==='ErrorState').length,1);
 f.query.data={id:'w',branches:[]};const record={branch:props.branch,kind:'workers',id:'w',loadError:'Parent offline'};
 tree=f.render(f.exports.BranchRecordPanel,record);assert.equal(tree.filter(n=>n.type==='ErrorState').length,0);assert.equal(tree.find(n=>n.type==='WorkerSchedules').props.loadError,'Parent offline');
 record.loadError=undefined;assert.equal(f.render(f.exports.BranchRecordPanel,record).filter(n=>n.type==='ErrorState').length,1);
});


test('Open Team waits for assignment sheet dismissal and cannot navigate during a pending action',()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {AssignWorker};');
 const render=()=>f.render(f.exports.AssignWorker,{branchId:'b',onClose(){}});
 render().find(n=>n.type==='BranchWorkerPicker').props.onManageTeam();
 assert.equal(f.routes.length,0);assert.equal(f.dismisses.length,1);
 assert.equal(typeof f.dismisses[0],'function');f.dismisses[0]();
 assert.deepEqual(f.routes,['/team']);
 f.action.busy=true;render().find(n=>n.type==='BranchWorkerPicker').props.onManageTeam();
 assert.equal(f.dismisses.length,1);assert.deepEqual(f.routes,['/team']);
});
