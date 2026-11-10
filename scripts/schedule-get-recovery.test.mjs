import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import * as dateFns from 'date-fns';
const jsx=(type,props,key)=>({type,props,key});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(file, extra='') {
 let index=0; const states=[],org={id:'org',branch_scope:null};
 const query={data:{blocks:[],exceptions:[]},isPending:false};
 const reference={data:{opening_hours:null,timezone:'UTC'}};
 const deps={axios:{isAxiosError:e=>!!e?.isAxiosError},'date-fns':dateFns,react:{useRef:()=>({current:null}),useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable',useWindowDimensions:()=>({fontScale:1,width:390}),Platform:{OS:'ios'}},
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},
 '../design/theme':{useTheme:()=>({colors:{}})},'../lib/organizations':{useOrganization:f=>f({organization:org}),permits:()=>true},
 '../lib/session':{errorText:e=>e.message},'../lib/validationError':{LocalValidationError:Error},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:()=>null},'../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({busy:false,uncertain:false,run:()=>{throw Error('Unexpected write');}})},
 '@tanstack/react-query':{useQuery:q=>q.queryKey.includes('worker-schedule')?query:reference}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 return {exports,query,reference,render:(Component,props)=>{index=0;return nodes(Component(props));}};
}
test('cached schedule and branch GET failures preserve editor identity and lock both editors until recovery',()=>{
 const f=fixture('src/components/Schedules.tsx'),props={worker:{id:'w',branches:[{branch_id:'b',is_active:true}]}};
 const editors=()=>f.render(f.exports.WorkerSchedules,props).filter(n=>['WeekEditor','ScheduleExceptions'].includes(n.type?.name));
 const original=editors();assert.equal(original.length,2);
 for(const target of [f.query,f.reference]) {
  target.error=Error('Offline');target.isError=true;
  const failed=editors();assert.equal(failed.length,2);
  failed.forEach((n,i)=>{assert.equal(n.type,original[i].type);assert.equal(n.key,original[i].key);assert.equal(n.props.disabled,true);});
  target.error=null;target.isError=false;assert.ok(editors().every(n=>!n.props.disabled));
 }
});
test('weekly hours and date draft survive GET failure, reject save, then become editable after recovery',()=>{
 const f=fixture('src/components/Schedules.tsx','\nexport {WeekEditor};'),props={workerId:'w',branchId:'b',blocks:[],opening:null,inline:true,onClose(){}};
 const render=disabled=>f.render(f.exports.WeekEditor,{...props,disabled});
 let n=render(false);const week={1:[{start:'10:00',end:'15:00'}]};
 n.find(n=>n.type==='OpeningHoursEditor').props.onChange(week);
 n.find(n=>n.type==='DateField').props.onChange('2026-12-01');
 n=render(true);assert.equal(n.find(n=>n.type==='OpeningHoursEditor').props.value,week);
 assert.equal(n.find(n=>n.type==='DateField').props.value,'2026-12-01');
 assert.ok(n.filter(n=>['OpeningHoursEditor','DateField','CheckField'].includes(n.type)).every(n=>n.props.disabled));
 n.find(n=>n.props.label==='Save changes').props.onPress();
 n=render(false);assert.equal(n.find(n=>n.type==='OpeningHoursEditor').props.value,week);assert.equal(n.find(n=>n.type==='DateField').props.value,'2026-12-01');
});
test('exception form stays mounted and cannot write during GET failure',async()=>{
 const f=fixture('src/components/Schedules.tsx','\nexport {ScheduleExceptions};'),props={workerId:'w',branchId:'b',entries:[],reload(){}};
 const render=disabled=>f.render(f.exports.ScheduleExceptions,{...props,disabled});
 let n=render(false);n.find(n=>n.props.label==='Add exception').props.onPress();
 const original=render(false).find(n=>n.type==='FormSheet');
 const failed=render(true).find(n=>n.type==='FormSheet');assert.equal(failed.key,original.key);assert.equal(failed.props.disabled,true);
 await assert.rejects(failed.props.write({}),/Unable to load/);
 assert.equal(render(false).find(n=>n.type==='FormSheet').props.disabled,false);
});
test('shared form retains entered values when externally disabled and blocks direct submit',()=>{
 const f=fixture('src/components/FormSheet.tsx'),props={title:'Exception',inline:true,fields:[{key:'reason',label:'Reason'}],permissions:[],onClose(){},write(){throw Error('Unexpected write');}};
 const render=disabled=>f.render(f.exports.FormSheet,{...props,disabled});
 let n=render(false);n.find(n=>n.type==='Field').props.onChangeText('Vacation draft');
 n=render(true);assert.equal(n.find(n=>n.type==='Field').props.value,'Vacation draft');assert.equal(n.find(n=>n.type==='Field').props.editable,false);
 n.find(n=>n.props.label==='Save changes').props.onPress();
 n=render(false);assert.equal(n.find(n=>n.type==='Field').props.value,'Vacation draft');assert.equal(n.find(n=>n.type==='Field').props.editable,true);
});

test('date, time and option pickers close on disable and stay closed after recovery',()=>{
 for (const [file,component,props] of [
  ['DateField','DateField',{label:'Date',value:'2026-12-01'}],
  ['TimeField','TimeField',{label:'Time',value:'09:00'}],
  ['WorkflowControls','OptionPicker',{label:'Type',value:'OFF',options:[{value:'OFF',label:'Day off'}]}],
 ]) {
  const f=fixture(`src/components/${file}.tsx`);
  const render=disabled=>f.render(f.exports[component],{...props,disabled,onChange(){}});
  let n=render(false);n.find(n=>n.type==='Pressable').props.onPress();
  assert.ok(render(false).some(n=>n.type==='Sheet'),file);
  assert.equal(render(true).some(n=>n.type==='Sheet'),false,file);
  assert.equal(render(false).some(n=>n.type==='Sheet'),false,file);
 }
});

test('branch schedule uses ancestor error while retaining locks and modal-local retry context',()=>{
 const f=fixture('src/components/Schedules.tsx'),props={worker:{id:'w',branches:[{branch_id:'b',is_active:true}]},loadError:'Parent offline',disabled:true,retry(){}};
 f.reference.error=Error('Reference offline');f.reference.isError=true;
 let tree=f.render(f.exports.WorkerSchedules,props);assert.equal(tree.filter(n=>n.type==='ErrorState').length,0);
 const exception=tree.find(n=>n.type?.name==='ScheduleExceptions');assert.equal(exception.props.disabled,true);assert.equal(exception.props.loadError,'Parent offline');assert.equal(typeof exception.props.retry,'function');
 props.loadError=undefined;tree=f.render(f.exports.WorkerSchedules,props);assert.equal(tree.filter(n=>n.type==='ErrorState').length,1);
});

test('exception modal recovery refetches parent, schedule and branch reference and keeps own failure visible',()=>{
 const f=fixture('src/components/Schedules.tsx'),calls=[];
 f.query.refetch=()=>{calls.push('schedule');f.query.error=null;};f.reference.refetch=()=>{calls.push('reference');f.reference.error=null;f.reference.isError=false;};
 const props={worker:{id:'w',branches:[{branch_id:'b',is_active:true}]},loadError:'Parent offline',disabled:true,retry(){calls.push('parent');props.loadError=undefined;props.disabled=false;}};
 f.reference.error=Error('Reference offline');f.reference.isError=true;
 const exception=()=>f.render(f.exports.WorkerSchedules,props).find(n=>n.type?.name==='ScheduleExceptions');
 assert.equal(exception().props.loadError,'Parent offline');exception().props.retry();assert.deepEqual(calls,['parent','schedule','reference']);assert.equal(exception().props.disabled,false);
 f.reference.error=Error('Reference offline');f.reference.isError=true;assert.equal(exception().props.loadError,'Reference offline');assert.equal(exception().props.disabled,true);exception().props.retry();assert.equal(exception().props.disabled,false);
});

test('schedule or reference access denial hides cached hours and exceptions until Retry restores access',()=>{
 const f=fixture('src/components/Schedules.tsx'),props={worker:{id:'w',branches:[{branch_id:'b',is_active:true}]}};
 for(const target of [f.query,f.reference])for(const status of [401,403]){
  target.error={isAxiosError:true,response:{status},message:'Denied'};target.isError=true;
  f.query.refetch=()=>{f.query.error=null;f.query.isError=false;};f.reference.refetch=()=>{f.reference.error=null;f.reference.isError=false;};
  const tree=f.render(f.exports.WorkerSchedules,props);assert.equal(tree.some(n=>['WeekEditor','ScheduleExceptions'].includes(n.type?.name)),false);tree.find(n=>n.type==='ErrorState').props.onRetry();assert.equal(f.render(f.exports.WorkerSchedules,props).some(n=>n.type?.name==='WeekEditor'),true);
 }
});
