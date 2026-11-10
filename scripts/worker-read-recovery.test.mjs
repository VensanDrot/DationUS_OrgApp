import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import * as dates from 'date-fns';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
const booking={id:'b',branch_id:'branch',status:'CONFIRMED',payment_status:'PARTIALLY_PAID',starts_at:'2026-01-01T12:00:00Z',ends_at:'2026-01-01T12:30:00Z',branch_timezone_snapshot:'UTC',currency:'USD',total_cents:5000,paid_cents:1000};
const org={id:'org',worker_id:'worker',branches:[{id:'branch',timezone:'UTC'}],permissions:['START_OWN_APPOINTMENT','COMPLETE_OWN_APPOINTMENT','MARK_OWN_NO_SHOW','WAIVE_OWN_NO_SHOW_FEE','RECORD_OWN_PAYMENT','SEND_OWN_PAYMENT_LINK']};
function fixture(file, selected=false) {
 let index=0,refIndex=0,mutation;const states=[],refs=[],writes=[],routes=[];
 const query={data:[booking],refetch(){query.retries=(query.retries??0)+1;}},schedule={data:{},refetch(){schedule.retries=(schedule.retries??0)+1;}},preview={isSuccess:true,data:{fee_cents:100,deposit_retained_cents:0,additional_fee_cents:100}};
 const deps={react:{useState:v=>{const i=index++;if(!(i in states))states[i]=selected&&i===2?'b':typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useRef:v=>refs[refIndex++]??(refs[refIndex-1]={current:v}),useEffect(){},useLayoutEffect:fn=>fn()},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Switch:'Switch',Pressable:'Pressable',ScrollView:'ScrollView',useWindowDimensions:()=>({height:844}),Animated:{View:'AnimatedView',ScrollView:'AnimatedScroll',Value:class {interpolate(){return 0;}},multiply:()=>0,event:()=>()=>{}}},
 'axios':{isAxiosError:e=>!!e?.isAxiosError},'expo-router':{useLocalSearchParams:()=>({}),router:{push:x=>routes.push(x)}},'date-fns':dates,
 '../design/theme':{fonts:{},useTheme:()=>({colors:{}})},'../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},
 '../lib/organizations':{useOrganization:f=>f({workerOrganization:org})},'../lib/session':{useSession:f=>f({user:{id:'u'}}),errorText:e=>e.message,api:{patch:async(...args)=>writes.push(args)}},
 '../lib/validationError':{LocalValidationError:Error},'../hooks/useNow':{useNow:()=>Date.parse('2026-01-01T12:00:00Z')},'../lib/bookingCalendar':{localMinutes:()=>720,calendarEvents:()=>[],appointmentLanes:()=>[]},'../lib/workerScheduleRanges':{scheduleRanges:()=>[]},
 '../lib/team/refreshAccess':{refreshTeamAccess:async()=>{}},'../lib/workerBookings':{workerDate:()=> '2026-01-01'},'@tanstack/react-query':{useIsMutating:()=>query.mutations??0,useQuery:q=>q.queryKey.includes('no-show')?preview:q.queryKey.includes('schedule')?schedule:query,useQueryClient:()=>({invalidateQueries(){}}),useMutation:opts=>{mutation=opts.mutationFn;return{mutate:body=>opts.mutationFn(body),reset(){},isPending:false};}}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 return {exports,query,schedule,preview,writes,routes,mutate:body=>mutation(body),render:(C,props)=>{index=0;refIndex=0;return nodes(C(props));}};
}
test('selected week dialog propagates either failed read and retries both while retaining appointment',()=>{
 const f=fixture('src/components/WorkerWeek.tsx',true),props={date:'2026-01-01',onChange(){}};
 const render=()=>f.render(f.exports.WorkerWeek,props);
 for(const source of [f.query,f.schedule]) {
  source.error=Error('Offline');const sheet=render().find(n=>n.type==='Sheet');let after;
  const card=sheet.props.children(callback=>after=callback);assert.equal(card.type,'WorkerAppointmentCard');assert.equal(card.props.readError,'Offline');assert.equal(card.props.bookings[0],booking);
  card.props.onRetry();assert.ok(f.query.retries);assert.ok(f.schedule.retries);
  const next=()=>{};card.props.beforeNavigate(next);assert.equal(after,next);
  source.error=null;
 }
 f.query.isFetching=true;f.schedule.isFetching=true;
 assert.equal(render().find(n=>n.type==='Sheet').props.children(()=>{}).props.readError,undefined,'ordinary polling must not lock actions');
});
test('cached source error blocks status mutation and payment entry, preserving confirmation draft and Cancel',async()=>{
 const f=fixture('src/components/WorkerActions.tsx');const render=readError=>f.render(f.exports.WorkerActions,{booking,org,readError,onRetry(){}});
 let n=render();n.find(n=>n.props.label==='No-show').props.onPress();n=render();n.find(n=>n.type==='Switch').props.onValueChange(true);n=render();n.find(n=>n.type==='Field').props.onChangeText('Preserve reason');
 n=render('Offline');assert.ok(n.some(n=>n.props.accessibilityRole==='alert'&&n.props.children==='Offline'));
 for(const label of ['Start','Complete','No-show','Payments','Confirm no-show'])assert.equal(n.find(n=>n.props.label===label).props.disabled,true,label);
 assert.equal(n.find(n=>n.props.label==='Cancel').props.disabled,false);assert.equal(n.find(n=>n.type==='Field').props.value,'Preserve reason');
 n.find(n=>n.props.label==='Payments').props.onPress();assert.equal(f.routes.length,0);
 await assert.rejects(async()=>f.mutate({status:'IN_PROGRESS'}),/Unable to load/);assert.equal(f.writes.length,0);
 n=render();assert.equal(n.find(n=>n.type==='Field').props.value,'Preserve reason');assert.equal(n.find(n=>n.props.label==='Confirm no-show').props.disabled,false);
});
test('no-show stale preview cannot submit while fetching or failed, independent of source readiness',async()=>{
 const f=fixture('src/components/WorkerActions.tsx');const render=()=>f.render(f.exports.WorkerActions,{booking,org});
 let n=render();n.find(n=>n.props.label==='No-show').props.onPress();
 for(const state of [{isFetching:true},{isFetching:false,error:Error('Preview offline')}]) {
  Object.assign(f.preview,state);n=render();if(state.isFetching){assert.ok(n.some(n=>n.type==='LoadingState'));assert.equal(n.some(n=>Array.isArray(n.props.children)&&n.props.children.includes('Policy fee')),false);}assert.equal(n.find(n=>n.props.label==='Confirm no-show').props.disabled,true);
  await assert.rejects(async()=>f.mutate({status:'NO_SHOW'}),/Unable to load/);
 }
 assert.equal(f.writes.length,0);
});
test('Payments waits for modal dismissal and rechecks failed source before chained navigation',()=>{
 const f=fixture('src/components/WorkerActions.tsx');let after;
 const render=readError=>f.render(f.exports.WorkerActions,{booking,org,readError,beforeNavigate:next=>after=next});
 render().find(n=>n.props.label==='Payments').props.onPress();assert.equal(f.routes.length,0);assert.equal(typeof after,'function');
 render('Offline');after();assert.equal(f.routes.length,0);
 render().find(n=>n.props.label==='Payments').props.onPress();after();assert.equal(f.routes.length,1);assert.equal(f.routes[0].pathname,'/worker-payment/[id]');
});
test('assistant-managed booking cannot expose or invoke worker writes',async()=>{
 const f=fixture('src/components/WorkerActions.tsx');const n=f.render(f.exports.WorkerActions,{booking:{...booking,worker_can_manage:false},org});
 assert.equal(n.some(n=>n.type==='Button'),false);await assert.rejects(async()=>f.mutate({status:'IN_PROGRESS'}),/Unable to load/);assert.equal(f.writes.length,0);
});

test('My day retains card identity on transient read failure and withholds stale cards/counts on forbidden reads',()=>{
 const f=fixture('src/components/WorkerAppointments.tsx');const render=()=>f.render(f.exports.WorkerAppointments,{});
 let n=render();assert.equal(n.filter(n=>n.type==='WorkerAppointmentCard').length,1);
 f.query.error=Error('Offline');n=render();const card=n.find(n=>n.type==='WorkerAppointmentCard');assert.equal(card.props.bookings[0],booking);assert.equal(card.props.readError,'Offline');card.props.onRetry();assert.equal(f.query.retries,1);
 f.query.error={isAxiosError:true,response:{status:403},message:'Forbidden'};n=render();assert.equal(n.some(n=>n.type==='WorkerAppointmentCard'),false);assert.equal(n.filter(n=>n.type==='Title'&&n.props.children==='—').length,3);
 f.query.error=null;n=render();assert.equal(n.find(n=>n.type==='WorkerAppointmentCard').props.readError,undefined);
});
test('calendar hides forbidden cached detail and locks sheet/week controls during status mutations',()=>{
 const f=fixture('src/components/WorkerWeek.tsx',true);const render=()=>f.render(f.exports.WorkerWeek,{date:'2026-01-01',today:'2026-01-01',onChange(){}});
 f.query.mutations=1;let n=render();assert.equal(n.find(n=>n.type==='Sheet').props.busy,true);for(const control of n.filter(n=>['Previous week','Next week'].includes(n.props.accessibilityLabel)||n.props.label==='Today'))assert.equal(control.props.disabled,true);
 for(const query of [f.query,f.schedule]){query.error={isAxiosError:true,response:{status:403},message:'Forbidden'};n=render();assert.equal(n.some(n=>n.type==='Sheet'),false);query.error=null;}
 f.query.mutations=0;assert.equal(render().find(n=>n.type==='Sheet').props.busy,false);
});
