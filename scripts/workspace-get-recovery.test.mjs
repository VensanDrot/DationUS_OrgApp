import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props,key)=>({type,props,key});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(file, extra='') {
 let index=0;const states=[],org={id:'org',branch_scope:null},user={id:'user'},state={organization:org,mode:'management'};
 const query={data:{id:'s',branch_services:[{branch_id:'b',is_active:true,branch:{is_active:true}}],service_workers:[]},refetch:async options=>{if(query.error&&options?.throwOnError)throw query.error;return {data:query.data,error:query.error};}};
 const deps={axios:{isAxiosError:e=>!!e?.isAxiosError},react:{useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useRef:v=>({current:v})},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable'},
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},
 '../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../lib/organizations':{useOrganization:Object.assign(f=>f(state),{getState:()=>state}),permits:()=>true},
 '../lib/session':{useSession:Object.assign(f=>f({user}),{getState:()=>({user})}),errorText:e=>e.message,api:{post:async()=>{throw Error('Write failed');}}},
 '../hooks/useUnsavedChanges':{useUnsavedChanges(){}},'../lib/unsavedChanges':{requestLeave:f=>f()},
 '@tanstack/react-query':{useQuery:()=>query,useQueryClient:()=>({invalidateQueries(){}})}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 return {exports,query,render:(Component,props)=>{index=0;return nodes(Component(props));}};
}
test('branch and service workspaces retain their keyed editor and expose cached GET errors for retry',async()=>{
 for(const name of ['BranchEditor','ServiceWorkspace']) {
  const f=fixture(`src/components/${name}.tsx`),render=()=>f.render(f.exports[name],{id:'s'});
  const original=render()[0];f.query.error=Error('Offline');
  const failed=render()[0];assert.equal(failed.type,original.type);assert.equal(failed.key,original.key);assert.equal(failed.props.loadError,'Offline');assert.equal(typeof failed.props.retry,'function');
  await assert.rejects(failed.props.reload(),/Offline/);
  f.query.error=null;assert.equal(render()[0].props.loadError,undefined);
 }
});
test('branch record GET failure keeps assignment editors mounted and rejects failed reload',async()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {BranchRecordPanel};');
 const render=()=>f.render(f.exports.BranchRecordPanel,{branch:{id:'b'},kind:'services',id:'s'});
 const before=render().find(n=>n.type==='ServiceAssignments');f.query.error=Error('Offline');
 const failed=render();assert.equal(failed.find(n=>n.type==='ServiceAssignments').type,before.type);assert.ok(failed.some(n=>n.type==='ErrorState'));
 await assert.rejects(failed.find(n=>n.type==='ServiceAssignments').props.reload(),/Offline/);
 f.query.error=null;assert.equal(render().some(n=>n.type==='ErrorState'),false);
});
test('failed assignment recovery keeps selected draft and blocked state until refresh succeeds',async()=>{
 const f=fixture('src/components/ServiceAssignments.tsx');let fail=true;
 const render=()=>f.render(f.exports.ServiceAssignments,{service:f.query.data,reload:async()=>{if(fail)throw Error('Offline');}});
 let n=render();n.find(n=>n.type==='Choice'&&n.props.label==='Choose branch').props.onChange({id:'new',label:'New branch'});
 n=render();n.find(n=>n.type==='CheckField').props.onChange(true);
 n=render();n.find(n=>n.props.label==='Assign branch').props.onPress();await new Promise(resolve=>setImmediate(resolve));
 n=render();await n.find(n=>n.props.label==='Refresh assignments before continuing').props.onPress();
 n=render();assert.equal(n.find(n=>n.type==='Choice'&&n.props.label==='Choose branch').props.value.id,'new');assert.equal(n.find(n=>n.props.label==='Assign branch').props.disabled,true);
 assert.ok(n.some(n=>n.props.children==='Offline'));
 fail=false;await n.find(n=>n.props.label==='Refresh assignments before continuing').props.onPress();
 n=render();assert.equal(n.some(n=>n.props.label==='Refresh assignments before continuing'),false);
});

for (const status of [401, 403]) test(`service access denial ${status} hides cached detail and permits retry`, () => {
 const f=fixture('src/components/ServiceWorkspace.tsx');
 f.query.error=Object.assign(Error('Access denied'),{isAxiosError:true,response:{status}});
 const tree=f.render(f.exports.ServiceWorkspace,{id:'s'});
 assert.ok(tree.some(n=>n.type==='ErrorState'));
 assert.equal(tree.some(n=>n.props.service),false);
 f.query.error=null;
 assert.ok(f.render(f.exports.ServiceWorkspace,{id:'s'}).some(n=>n.props.service));
});

for (const status of [401, 403]) test(`customer access denial ${status} hides cached identity and permits retry`, () => {
 const f=fixture('src/components/CustomerWorkspace.tsx');
 f.query.error=Object.assign(Error('Access denied'),{isAxiosError:true,response:{status}});
 const tree=f.render(f.exports.CustomerWorkspace,{id:'s'});
 assert.ok(tree.some(n=>n.type==='ErrorState'));
 assert.equal(tree.some(n=>n.props.customer),false);
 f.query.error=null;
 assert.ok(f.render(f.exports.CustomerWorkspace,{id:'s'}).some(n=>n.props.customer));
});
test('customer cached refresh failure preserves keyed editor and exposes retry',()=>{
 const f=fixture('src/components/CustomerWorkspace.tsx');
 const before=f.render(f.exports.CustomerWorkspace,{id:'s'})[0];
 f.query.error=Error('Offline');
 const after=f.render(f.exports.CustomerWorkspace,{id:'s'})[0];
 assert.equal(after.type,before.type);assert.equal(after.key,before.key);
 assert.equal(after.props.loadError,'Offline');assert.equal(typeof after.props.retry,'function');
});

test('standalone customer editor retains draft identity on transient error and hides forbidden contacts',()=>{
 const f=fixture('src/components/CustomerEditor.tsx');const render=()=>f.render(f.exports.CustomerEditor,{id:'s'});const before=render()[0];f.query.error=Error('Offline');const after=render()[0];assert.equal(after.type,before.type);assert.equal(after.key,before.key);assert.equal(after.props.loadError,'Offline');assert.equal(typeof after.props.retry,'function');
 for(const status of [401,403]){f.query.error={isAxiosError:true,response:{status},message:'Denied'};assert.equal(render().some(n=>n.props.customer),false);assert.ok(render().some(n=>n.type==='ErrorState'));}
 f.query.error=null;assert.equal(render()[0].props.loadError,undefined);
});

for(const status of [401,403])test(`branch ${status} hides cached editor and restores only after retry`,()=>{
 const f=fixture('src/components/BranchEditor.tsx');f.query.error={isAxiosError:true,response:{status},message:'Denied'};
 let tree=f.render(f.exports.BranchEditor,{id:'b'});assert.equal(tree.some(n=>n.props.branch),false);assert.ok(tree.some(n=>n.type==='ErrorState'));
 f.query.error=null;assert.ok(f.render(f.exports.BranchEditor,{id:'b'}).some(n=>n.props.branch));
});
test('branch record propagates parent recovery locks without replacing child assignment draft',()=>{
 const f=fixture('src/components/BranchTools.tsx','\nexport {BranchRecordPanel};');const props={branch:{id:'b'},kind:'services',id:'s'};
 const before=f.render(f.exports.BranchRecordPanel,props).find(n=>n.type==='ServiceAssignments');props.loadError='Offline';let retries=0;props.retry=()=>retries++;
 const tree=f.render(f.exports.BranchRecordPanel,props),after=tree.find(n=>n.type==='ServiceAssignments');assert.equal(after.type,before.type);assert.equal(after.props.readOnly,true);assert.equal(after.props.loadError,'Offline');after.props.retry();assert.equal(retries,1);
});
test('readonly assignments retain choices and prevent direct submission',async()=>{
 const f=fixture('src/components/ServiceAssignments.tsx'),props={service:f.query.data,reload:async()=>{},readOnly:false};let tree=f.render(f.exports.ServiceAssignments,props);
 tree.find(n=>n.type==='Choice'&&n.props.label==='Choose branch').props.onChange({id:'new',label:'New branch'});tree=f.render(f.exports.ServiceAssignments,props);tree.find(n=>n.type==='CheckField').props.onChange(true);
 props.readOnly=true;tree=f.render(f.exports.ServiceAssignments,props);const button=tree.find(n=>n.props.label==='Assign branch');assert.equal(button.props.disabled,true);await button.props.onPress();assert.equal(f.render(f.exports.ServiceAssignments,props).some(n=>n.props.children==='Write failed'),false);
 props.readOnly=false;tree=f.render(f.exports.ServiceAssignments,props);assert.equal(tree.find(n=>n.type==='Choice'&&n.props.label==='Choose branch').props.value.id,'new');assert.equal(tree.find(n=>n.props.label==='Assign branch').props.disabled,false);
});
