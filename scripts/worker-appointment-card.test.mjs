import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
const text=n=>Array.isArray(n)?n.map(text).join(' '):n?.props?text(n.props.children):typeof n==='string'||typeof n==='number'?String(n):'';
const exports={};
const en=JSON.parse(readFileSync('src/locales/en.json','utf8'));
const deps={'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},'lucide-react-native':{MapPin:'MapPin',UsersRound:'UsersRound'},'../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../lib/i18n':{useT:()=>s=>en[s]??s},'../lib/preferences':{usePreferences:f=>f({locale:'en'})},'./ui':{Label:'Label',Muted:'Muted'},'./WorkerActions':{WorkerActions:'WorkerActions'}};
vm.runInNewContext(ts.transpileModule(readFileSync('src/components/WorkerAppointmentCard.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>{assert.ok(k in deps,k);return deps[k]}});
const base={id:'a',status:'CONFIRMED',payment_status:'PARTIALLY_PAID',total_cents:5000,paid_cents:2000,currency:'USD',customer_name_snapshot:'Taylor',service_name_snapshot:'Haircut',branch_name_snapshot:'Main',branch_timezone_snapshot:'America/New_York',duration_minutes:30,starts_at:'2026-10-12T14:00:00Z',ends_at:'2026-10-12T14:30:00Z',customer_notes:'Keep length',worker_can_manage:true};
const render=bookings=>exports.WorkerAppointmentCard({bookings,org:{id:'org'}});
test('appointment card retains service value, outstanding balance, notes and existing handlers',()=>{
 const tree=render([base]);assert.match(text(tree),/Taylor/);assert.match(text(tree),/\$50\.00/);assert.match(text(tree),/\$30\.00 · Amount due/);assert.match(text(tree),/Keep length/);
 assert.equal(nodes(tree).find(n=>n.type==='WorkerActions').props.booking,base);
});
test('class cards subtract enrollment coverage and exclude actions for assistants',()=>{
 const first={...base,class_session_id:'session',class_enrollment_id:'enrollment',class_coverage_cents:3000};
 const second={...base,id:'b',customer_name_snapshot:'Alex',worker_can_manage:false,paid_cents:0,class_session_id:'session'};
 const tree=render([first,second]);assert.match(text(tree),/2 attendees/);assert.match(text(tree),/Covered by enrollment/);assert.match(text(tree),/\$50\.00 Amount due/);assert.match(text(tree),/Lead master manages attendee actions/);
 assert.equal(nodes(tree).filter(n=>n.type==='WorkerActions').length,1);
 assert.equal(nodes(tree).find(n=>n.type==='WorkerActions').props.booking,first);
});
test('paid badges require paid status and zero remaining balance',()=>{
 assert.match(text(render([{...base,paid_cents:5000,payment_status:'PAID'}])),/Paid/);
 assert.match(text(render([{...base,payment_status:'PAID'}])),/\$30\.00 · Amount due/);
});

test('calendar detail card exposes branch, end time, status, payment summary and guards',()=>{
 const retry=()=>{},dismiss=()=>{};
 const tree=exports.WorkerAppointmentCard({bookings:[{...base,worker_name_snapshot:'Alex Master'}],org:{id:'org'},detailed:true,readError:'Offline',onRetry:retry,beforeNavigate:dismiss});
 const content=text(tree);
 for(const value of ['Main','10:00','10:30','Confirmed','Partially paid','Paid so far','Amount due','Alex Master','Keep length','$20.00','$30.00'])assert.ok(content.includes(value),value);
 const action=nodes(tree).find(n=>n.type==='WorkerActions');assert.equal(action.props.readError,'Offline');assert.equal(action.props.onRetry,retry);assert.equal(action.props.beforeNavigate,dismiss);
});

test('detailed payment statuses use existing translated display labels without changing status',()=>{
 for(const [payment_status,label] of [['UNPAID','Unpaid'],['PARTIALLY_PAID','Partially paid'],['PAID','Paid'],['REFUNDED','Refunded']]) {
  const item={...base,payment_status};
  const tree=exports.WorkerAppointmentCard({bookings:[item],org:{id:'org'},detailed:true});
  assert.ok(nodes(tree).some(n=>n.type==='Muted'&&n.props.children===label),payment_status);
  assert.equal(nodes(tree).find(n=>n.type==='WorkerActions').props.booking.payment_status,payment_status);
 }
});
