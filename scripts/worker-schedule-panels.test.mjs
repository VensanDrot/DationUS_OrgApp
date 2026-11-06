import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Intl,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;}
function runtime(){let i=0;const states=[];return {clear:()=>{i=0;states.length=0;},reset:()=>{i=0;},react:{useState:v=>{const n=i++;if(!(n in states))states[n]=typeof v==='function'?v():v;return[states[n],value=>states[n]=typeof value==='function'?value(states[n]):value];}}};}
function scheduleFixture(){
 const r=runtime(),org={id:'org',branch_scope:null},worker={id:'worker',branches:[{branch_id:'a',branch_name:'First',is_active:true},{branch_id:'b',branch_name:'Second',is_active:true}]};
 const data={blocks:[],exceptions:[{id:'off',branch_id:null,type:'OFF'},{id:'a-only',branch_id:'a',type:'OFF'},{id:'b-only',branch_id:'b',type:'CUSTOM_HOURS'}]};
 const deps={react:r.react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},'../lib/i18n':{useT:()=>s=>s},'../lib/organizations':{useOrganization:f=>f({organization:org}),permits:()=>true},'../lib/unsavedChanges':{requestLeave:fn=>fn()},'../hooks/useUnsavedChanges':{useUnsavedChanges:()=>null},'../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({busy:false,uncertain:false})},'@tanstack/react-query':{useQuery:q=>q.queryKey.includes('worker-schedule')?{data,isPending:false}:{data:{timezone:'America/New_York',opening_hours:null}}}};
 const module=load('src/components/Schedules.tsx',deps);
 return {worker,render:(extra={})=>{r.reset();return nodes(module.WorkerSchedules({worker,...extra}));},reset:r.reset};
}
test('schedule branch tabs select only assigned branches and recover when an assignment disappears',()=>{
 const f=scheduleFixture();let n=f.render(),tabs=n.find(n=>n.type==='Tabs');assert.equal(tabs.props.value,'a');tabs.props.onChange('b');n=f.render();assert.equal(n.find(n=>n.type==='Tabs').props.value,'b');f.worker.branches.pop();n=f.render();assert.equal(n.find(n=>typeof n.type==='function'&&n.type.name==='WeekEditor').props.branchId,'a');
});
test('worker calendar receives global plus selected-branch exceptions through the week editor',()=>{
 const f=scheduleFixture(),n=f.render(),editor=n.find(n=>typeof n.type==='function'&&n.type.name==='WeekEditor');assert.deepEqual(Array.from(editor.props.exceptions,e=>e.id),['off','a-only']);
 f.reset();const inner=nodes(editor.type(editor.props)),calendar=inner.find(n=>n.type==='OpeningHoursEditor');assert.equal(calendar.props.calendarExceptions,editor.props.exceptions);
});
test('missing or unassigned fixed branch never renders an editable schedule',()=>{
 const f=scheduleFixture();assert.equal(f.render({branchId:'not-assigned'}).some(n=>typeof n.type==='function'&&n.type.name==='WeekEditor'),false);f.worker.branches=[];const n=f.render();assert.ok(n.find(n=>n.type==='EmptyState'&&n.props.title==='No branches assigned'));assert.equal(n.some(n=>n.type==='Tabs'),false);
});
test('calendar preview applies provided time off and custom hours instead of recurring hours',()=>{
 const r=runtime(),queries=[],hours=load('src/lib/openingHours.ts',{});
 const deps={react:r.react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable',useWindowDimensions:()=>({width:390})},'../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},'../lib/organizations':{useOrganization:f=>f({organization:{id:'org'}})},'../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../lib/bookingCalendar':{localDate:()=> '2026-10-09'},'../lib/openingHours':hours,'@tanstack/react-query':{useQuery:q=>{queries.push(q);return {isPending:true};}}};
 const module=load('src/components/OpeningHoursEditor.tsx',deps),off={id:'off',type:'OFF',start_date:'2026-10-09',end_date:'2026-10-09',recurrence:'NONE'},custom={id:'special',type:'CUSTOM_HOURS',start_date:'2026-10-10',end_date:'2026-10-10',recurrence:'NONE',start:'11:00',end:'13:00'};
 const props={value:{5:[{start:'09:00',end:'17:00'}]},initial:{},timezone:'UTC',disabled:false,onChange(){},calendarExceptions:[off,custom]};
 let n=nodes(module.OpeningHoursEditor(props));n.find(n=>n.type==='SegmentedControl').props.onChange('calendar');r.reset();n=nodes(module.OpeningHoursEditor(props));assert.ok(n.find(n=>n.props.accessibilityLabel==='2026-10-09: Closed'));assert.ok(n.find(n=>n.props.accessibilityLabel==='2026-10-10: 11:00–13:00'));assert.equal(queries.at(-1).enabled,false);
});

function exceptionFixture({scope=null,workerId='worker',entries=[]}={}) {
 const r=runtime(),calls=[],org={id:'org',branch_scope:scope};let current=org;
 const useOrganization=Object.assign(f=>f({organization:org}),{getState:()=>({organization:current})});
 const deps={react:r.react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},
 '../design/theme':{useTheme:()=>({colors:{}})},'../lib/organizations':{useOrganization,permits:()=>true},
 '../lib/validationError':{LocalValidationError:Error},'date-fns':{format:()=> '2026-10-09'},
 '../lib/session':{api:{post:async(...args)=>calls.push(args),delete:async(...args)=>calls.push(args)}},
 '@tanstack/react-query':{useQuery:()=>({data:{blocks:[],exceptions:entries},refetch:async()=>{}})}};
 const module=load('src/components/Schedules.tsx',deps);
 const tree=nodes(module.WorkerSchedules({worker:{id:'worker',branches:[{branch_id:'a',is_active:true}]}}));
 const Component=tree.find(n=>typeof n.type==='function'&&n.type.name==='ScheduleExceptions').type;
 r.clear();
 const props={workerId,branchId:'a',entries,reload:async()=>{}};
 return {calls,setScope:value=>{current={...org,branch_scope:value};},render:()=>{r.reset();return nodes(Component(props));}};
}
test('exception creation is inline above existing rows; removal retains its confirmation sheet',()=>{
 const entry={id:'off',type:'OFF',branch_id:'a',start_date:'2026-10-12',end_date:'2026-10-12',recurrence:'NONE'};
 const f=exceptionFixture({entries:[entry]});let n=f.render();n.find(n=>n.type==='Button'&&n.props.label==='Add exception').props.onPress();n=f.render();
 const form=n.find(n=>n.type==='FormSheet');assert.equal(form.props.inline,true);assert.ok(n.indexOf(form)<n.findIndex(n=>n.type==='Button'&&n.props.label==='Remove'));
 assert.equal(n.find(n=>n.type==='Button'&&n.props.label==='Remove').props.disabled,true);
 assert.deepEqual(Array.from(form.props.fields.slice(0,4),f=>f.key),['type','recurrence','start_date','end_date']);
 form.props.onClose();n=f.render();n.find(n=>n.type==='Button'&&n.props.label==='Remove').props.onPress();n=f.render();assert.equal(n.find(n=>n.type==='FormSheet').props.inline,false);
});
test('exception save rejects changed branch scope and reversed dates before sending',async()=>{
 const f=exceptionFixture();let n=f.render();n.find(n=>n.type==='Button'&&n.props.label==='Add exception').props.onPress();n=f.render();const form=n.find(n=>n.type==='FormSheet');
 const values={type:'OFF',start_date:'2026-10-12',end_date:'2026-10-12',recurrence:'NONE',reason:'Vacation'};
 f.setScope(['b']);await assert.rejects(form.props.write(values),/account changed/);assert.equal(f.calls.length,0);
 f.setScope(['a']);await assert.rejects(form.props.write({...values,all:true}),/account changed/);assert.equal(f.calls.length,0);
 await assert.rejects(form.props.write({...values,end_date:'2026-10-11'}),/dates and times/);assert.equal(f.calls.length,0);
 await form.props.write(values);assert.equal(f.calls.length,1);assert.equal(f.calls[0][1].branch_id,'a');
});

function formFixture() {
 const r=runtime(),writes=[],leaves=[],action={busy:false,uncertain:false,run:async fn=>fn()};let closed=0;
 const deps={react:r.react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},
 '../lib/i18n':{useT:()=>s=>s},'../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},
 '../design/theme':{useTheme:()=>({colors:{}})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:()=> 'draft'},'../lib/unsavedChanges':{requestLeave:(fn,ids)=>leaves.push({fn,ids})}};
 const {FormSheet}=load('src/components/FormSheet.tsx',deps);
 const props={title:'Add exception',inline:true,submitLabel:'Add',requireConfirmation:false,permissions:['UPDATE_BRANCH'],
 fields:[{key:'start_date',label:'Start date',type:'date',initial:'',required:true,row:'dates'},
 {key:'end_date',label:'End date',type:'date',initial:'',required:true,row:'dates'},
 {key:'reason',label:'Reason (optional)',initial:''}],onClose:()=>closed++,write:async v=>writes.push(v)};
 const render=(extra={})=>{Object.assign(props,extra);r.reset();FormSheet(props);r.reset();return nodes(FormSheet(props));};
 return {render,action,writes,leaves,get closed(){return closed;}};
}
test('calendar reselection updates both dates while retaining the exception reason',()=>{
 const f=formFixture();let n=f.render();assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Add').props.disabled,true);
 n.find(x=>x.type==='Field').props.onChangeText('Family event');
 n=f.render({fieldUpdates:{key:1,values:{start_date:'2026-10-12',end_date:'2026-10-12'}}});
 assert.deepEqual(n.filter(x=>x.type==='DateField').map(x=>x.props.value),['2026-10-12','2026-10-12']);
 n=f.render({fieldUpdates:{key:2,values:{start_date:'2026-10-14',end_date:'2026-10-14'}}});
 assert.deepEqual(n.filter(x=>x.type==='DateField').map(x=>x.props.value),['2026-10-14','2026-10-14']);
 assert.equal(n.find(x=>x.type==='Field').props.value,'Family event');
 assert.equal(n.some(x=>x.type==='CheckField'),false);
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Add').props.disabled,false);
 n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();assert.equal(f.closed,0);assert.equal(f.leaves.length,1);
 f.leaves[0].fn();assert.equal(f.closed,1);
});
test('calendar changes cannot alter a busy or uncertain exception submission',async()=>{
 const f=formFixture();let n=f.render({fieldUpdates:{key:1,values:{start_date:'2026-10-12',end_date:'2026-10-12'}}});
 n.filter(x=>x.type==='DateField').forEach(x=>x.props.onChange('2026-10-12'));
 f.action.busy=true;
 n=f.render({fieldUpdates:{key:2,values:{start_date:'2026-10-14',end_date:'2026-10-14'}}});
 assert.deepEqual(n.filter(x=>x.type==='DateField').map(x=>x.props.value),['2026-10-12','2026-10-12']);
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Add').props.disabled,true);
 f.action.busy=false;f.action.uncertain=true;n=f.render();assert.equal(n.find(x=>x.type==='DateField').props.value,'2026-10-12');
 f.action.uncertain=false;n=f.render();assert.equal(n.find(x=>x.type==='DateField').props.value,'2026-10-14');
 n.find(x=>x.type==='Button'&&x.props.label==='Add').props.onPress();await new Promise(setImmediate);
 assert.equal(f.writes[0].start_date,'2026-10-14');assert.equal(f.closed,1);
});

test('modal footer cancel keeps discard confirmation inside the active sheet',()=>{
 const f=formFixture();let n=f.render({inline:false,cancelLabel:'Keep active'});
 n.find(x=>x.type==='Field').props.onChangeText('Temporary reason');
 n=f.render();n.find(x=>x.type==='Button'&&x.props.label==='Keep active').props.onPress();
 n=f.render();assert.equal(f.closed,0);assert.equal(f.leaves.length,0);
 n.find(x=>x.type==='Button'&&x.props.label==='Keep editing').props.onPress();
 n=f.render();assert.equal(n.find(x=>x.type==='Field').props.value,'Temporary reason');
 n.find(x=>x.type==='Button'&&x.props.label==='Keep active').props.onPress();
 n=f.render();n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();
 assert.equal(f.closed,1);
});


test('required form reasons enforce trimmed minimum length before submission',()=>{
 const f=formFixture();
 const fields=[{key:'reason',label:'Reason',required:true,minLength:3}];
 let n=f.render({fields});
 for (const [reason,disabled] of [['',true],[' a ',true],['ab',true],[' abc ',false]]) {
  n.find(x=>x.type==='Field'&&x.props.label==='Reason').props.onChangeText(reason);
  n=f.render();
  assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Add').props.disabled,disabled);
 }
 assert.equal(f.writes.length,0);
});

test('annual native calendar handles leap-day closures and year-spanning ranges',()=>{
 const {exceptionApplies,openingForDate}=load('src/lib/openingHours.ts',{});
 const e={id:'qa',type:'OFF',start_date:'2024-02-29',end_date:'2024-02-29',recurrence:'YEARLY'};
 for(const [date,expected] of [['2028-02-29',true],['2027-02-28',false],['2027-03-01',false],['2100-03-01',false]]) assert.equal(exceptionApplies(e,date),expected);
 assert.equal(openingForDate({2:[{start:'09:00',end:'17:00'}]},[e],'2028-02-29').ranges.length,0);
 const crossing={...e,start_date:'2024-12-24',end_date:'2025-01-02'};
 for(const [date,expected] of [['2028-12-25',true],['2029-01-01',true],['2029-01-03',false]]) assert.equal(exceptionApplies(crossing,date),expected);
});
