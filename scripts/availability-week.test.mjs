import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(path, deps={}) { const exports={}; vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>{assert.ok(k in deps,k);return deps[k];}});return exports; }
const dates=load('src/lib/availabilityWeek.ts');
test('weeks run Monday through Sunday across year boundaries and leap days',()=>{
 assert.deepEqual(Array.from(dates.availabilityWeek('2027-01-03')),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
 assert.equal(dates.shiftAvailabilityDate('2028-02-28',1),'2028-02-29');
 assert.equal(dates.shiftAvailabilityDate('2026-03-08',7),'2026-03-15');
 assert.equal(dates.shiftAvailabilityDate('2026-11-01',-7),'2026-10-25');
});
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture({disabled=false,workerId='worker',states=[]}={}) {
 let queries;const calls=[],changes=[];
 const {WeekAvailability}=load('src/components/bookings/WeekAvailability.tsx',{
  'react/jsx-runtime':{jsx,jsxs:jsx},
  'react-native':{ActivityIndicator:'Spinner',Pressable:'Pressable',ScrollView:'ScrollView',View:'View'},
  'lucide-react-native':{ChevronLeft:'Left',ChevronRight:'Right',CircleAlert:'ErrorIcon'},
  '@tanstack/react-query':{useQueries:o=>{queries=o.queries;return queries.map((_,i)=>({isPending:false,isFetching:false,isError:false,data:{slots:[]},refetch:()=>calls.push({retry:i}),...states[i]}));}},
  '../../lib/session':{api:{get:async(...args)=>{calls.push(args);return {data:{slots:[]}};}}},
  '../../lib/availabilityWeek':dates,'../../lib/i18n':{useT:()=>s=>s},
  '../../lib/preferences':{usePreferences:f=>f({locale:'en'})},
  '../../design/theme':{fonts:{semibold:'semi'},useTheme:()=>({colors:{}})},
  '../ui':{Button:'Button',Label:'Label'},
 });
 const tree=WeekAvailability({orgId:'org',userId:'user',bookingId:'booking',branchId:'branch',serviceId:'service',workerId,date:'2026-09-27',disabled,onChange:d=>changes.push(d)});
 return {queries,calls,changes,nodes:nodes(tree)};
}
test('week navigation and day selection emit dates without choosing a time',()=>{
 const f=fixture();const buttons=f.nodes.filter(n=>n.type==='Pressable');
 buttons[0].props.onPress();buttons[1].props.onPress();buttons[2].props.onPress();
 assert.deepEqual(f.changes,['2026-09-20','2026-10-04','2026-09-21']);
 assert.equal(buttons.at(-1).props.accessibilityState.selected,true);
});
test('summary requests bind user, booking, branch and worker and forward cancellation',async()=>{
 const f=fixture();const signal={aborted:false};await f.queries[0].queryFn({signal});
 const [url,options]=f.calls[0];assert.equal(url,'/orgs/org/bookings/availability');
 assert.equal(options.signal,signal);assert.equal(options.params.worker_id,'worker');assert.equal(options.params.booking_id,'booking');
 assert.equal(options.params.branch_id,'branch');assert.equal(options.params.ignore_advance_window,true);
 assert.ok(f.queries[0].queryKey.includes('user'));assert.equal(f.queries[0].queryKey.at(-1),'2026-09-21');
 assert.ok(fixture({workerId:'other'}).queries[0].queryKey.includes('other'));
 assert.ok(fixture({disabled:true}).queries.every(q=>!q.enabled));
 assert.ok(fixture({workerId:''}).queries.every(q=>!q.enabled));
});
test('pending and failed summaries are not announced as unavailable and errors can retry',()=>{
 const f=fixture({states:[{isPending:true},{isError:true,data:undefined},{data:{slots:[{worker:{id:'worker'}}]}}]});
 const days=f.nodes.filter(n=>n.type==='Pressable').slice(2);
 assert.match(days[0].props.accessibilityLabel,/Loading/);assert.match(days[1].props.accessibilityLabel,/Unable to load/);assert.match(days[2].props.accessibilityLabel,/Available/);
 f.nodes.find(n=>n.type==='Button'&&n.props.label==='Retry').props.onPress();assert.deepEqual(f.calls,[{retry:1}]);
});
