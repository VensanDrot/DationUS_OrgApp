import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const jsx = (type, props) => ({type, props});
const nodes = n => Array.isArray(n) ? n.flatMap(nodes) : n?.props ? [n, ...nodes(n.props.children), ...nodes(n.props.actions)] : [];
const text = n => Array.isArray(n) ? n.map(text).join(' ') : n?.props ? text(n.props.children) : typeof n === 'string' || typeof n === 'number' ? String(n) : '';
function fixture() {
  let index = 0;
  const states = [];
  const row = {worker_id:'worker', worker_name:'Taylor', currency:'USD', service_visits:1, class_sessions:2, assisted_sessions:3, class_attendances:4, completed_visits:5, cancelled_visits:6, booked_cents:700, coverage_cents:800, collected_cents:900, refunded_cents:100, net_cents:800, tips_cents:200, fees_cents:300};
  const query = {data:{workers:[row],branches:[]},isFetching:false,error:null};
  const deps = {
    'react/jsx-runtime':{jsx,jsxs:jsx},
    'react-native':{View:'View',Pressable:'Pressable',Animated:{Value:class {},View:'AnimatedView',ScrollView:'ScrollView',event:()=>()=>{}}},
    react:{useState: init => {const i=index++; if(!(i in states))states[i]=typeof init==='function'?init():init;return [states[i],v=>states[i]=v];}},
    '@tanstack/react-query':{useQuery:()=>query},
    'date-fns':{format:()=> '2026-10-09', subDays:d=>d, addDays:d=>d, parseISO:s=>new Date(s)},
    '../lib/preferences':{usePreferences:f=>f({locale:'en'})},
    '../lib/organizations':{useOrganization:f=>f({organization:{id:'org'}})},
    '../lib/session':{useSession:f=>f({user:{id:'user'}}),errorText:e=>e.message},
    '../lib/i18n':{useT:()=>s=>s},
    '../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},
  };
  const exports={};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/app/worker-earnings.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,p)=>p})});
  const render=()=>{index=0;const report=exports.default().props.children;return report.type(report.props);};
  const find=(type)=>nodes(render()).find(n=>n.type===type);
  return {query,render,find};
}
test('failed report refresh hides cached rows, totals and empty state until recovery',()=>{
 const f=fixture();assert.match(text(f.render()),/Taylor/);
 f.query.error=new Error('Refresh failed');
 const result=f.render();assert.match(text(result),/Refresh failed/);assert.doesNotMatch(text(result),/Taylor|By worker/);assert.equal(f.find('EmptyState'),undefined);assert.equal(f.find('CsvExport').props.disabled,true);
 f.query.error=null;assert.match(text(f.render()),/Taylor/);
 f.query.data.workers=[];assert.equal(f.find('EmptyState').props.title,'No worker activity in this period');
 assert.equal(f.find('CsvExport').props.disabled,true);
 f.query.data=undefined;f.query.isFetching=true;assert.doesNotMatch(text(f.render()),/By worker|No worker activity/);
});
test('visit activity follows website column order and includes both omitted report explanations',()=>{
 const f=fixture();f.find('Tabs').props.onChange('visits');
 const values=nodes(f.render()).filter(n=>n.type==='Label').map(text);
 const headings=['Service visits','Class sessions','Assisted class sessions','Class attendances','Completed visits','Cancelled / no-show','Booking value','Prepaid coverage'];
 const start=values.indexOf('Worker');assert.deepEqual(values.slice(start+1,start+9),headings);
 const worker=values.indexOf('Taylor');assert.deepEqual(values.slice(worker+1,worker+9),['1','2','3','4','5','6','$7.00','$8.00']);
 f.find('Pressable').props.onPress();const help=text(f.render());
 assert.match(help,/Assisted class sessions count each booked session once per assistant/);
 assert.match(help,/Coverage is a face value, not new income/);
});

test('worker names stay pinned and date bounds are passed to both pickers',()=>{
 const f=fixture();const tree=nodes(f.render());
 const pinned=tree.filter(n=>n.type==='AnimatedView');assert.equal(pinned.length,2);
 assert.equal(pinned[0].props.style.transform[0].translateX,pinned[1].props.style.transform[0].translateX);
 const dates=tree.filter(n=>n.type==='DateField');assert.equal(dates.length,2);
 for(const date of dates){assert.ok(Number.isFinite(date.props.minimumDate.getTime()));assert.ok(Number.isFinite(date.props.maximumDate.getTime()));}
});
