import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const filters={};vm.runInNewContext(compile(readFileSync('src/lib/bookingListFilters.ts','utf8')),{exports:filters});
function fixture(initial={}){
 const params={view:'list',...initial};let index=0,states=[],queries=[],branchRows=[];
 const deps={
  'react/jsx-runtime':{jsx,jsxs:jsx},
  react:{useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]},useEffect(){}},
  'react-native':{View:'View',Pressable:'Pressable',useWindowDimensions:()=>({width:390,fontScale:1})},
  'expo-router':{useLocalSearchParams:()=>params,router:{setParams:v=>Object.assign(params,v)}},
  '../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{}})},
  '../lib/session':{useSession:f=>f({user:{id:'actor'}})},
  '../lib/organizations':{useOrganization:f=>f({organization:{id:'org',branch_scope:null}}),permits:()=>true},
  '../lib/bookingListFilters':filters,
  '../lib/bookingCalendar':{localDate:()=> '2026-11-06',validCalendarDate:v=>/^\d{4}-\d{2}-\d{2}$/.test(v??'')},
  '@tanstack/react-query':{useQueries:()=>[],useQuery:q=>{queries.push(q);return {isPending:false,isFetching:false,data:q.queryKey.includes('booking-branches')?branchRows:q.queryKey.includes('booking-list-services')||q.queryKey.includes('booking-list-workers')?[]:q.queryKey.includes('bookings')?{items:[],total:0,has_more:false}:undefined}}},
 };
 const exports={};vm.runInNewContext(compile(readFileSync('src/app/bookings.tsx','utf8')+'\nexports.Content=BookingsContent;'),{exports,Date,Intl,setTimeout,clearTimeout,require:k=>k.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[k]??new Proxy({},{get:(_,key)=>key}))});
 return {params,get queries(){return queries},setBranches:rows=>branchRows=rows,render(){index=0;queries=[];return nodes(exports.Content())}};
}
test('invalid booking list dates remain explained when filters are collapsed and clearing restores reads',()=>{
 const f=fixture({from:'2026-11-20',to:'2026-11-01'});let n=f.render();
 const message='Choose valid dates with the end on or after the start.';
 const panel=n.find(x=>x.type==='BookingFiltersPanel');assert.equal(panel.props.open,false);
 assert.ok(n.some(x=>x.props.accessibilityRole==='alert'&&x.props.children===message));
 assert.equal(nodes(panel).some(x=>x.props.children===message),false,'alert must be outside the hidden filter content');
 assert.equal(f.queries.find(q=>q.queryKey.includes('bookings')).enabled,false);
 n.find(x=>x.type==='Button'&&x.props.label==='Clear').props.onPress();n=f.render();
 assert.equal(n.some(x=>x.props.children===message),false);
 assert.equal(f.queries.find(q=>q.queryKey.includes('bookings')).enabled,true);
});
test('booking creation stays disabled until at least one active branch is available',()=>{
 const f=fixture();let n=f.render();
 assert.equal(nodes(n.find(x=>x.type==='PageHeader').props.actions).find(x=>x.type==='Button'&&x.props.label==='Add booking').props.disabled,true);
 f.setBranches([{id:'b',name:'Branch',timezone:'America/New_York'}]);n=f.render();
 assert.equal(nodes(n.find(x=>x.type==='PageHeader').props.actions).find(x=>x.type==='Button'&&x.props.label==='Add booking').props.disabled,false);
});
