import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
const text=x=>Array.isArray(x)?x.map(text).join(' '):x?.props?text(x.props.children):typeof x==='string'||typeof x==='number'?String(x):'';
function fixture(locale="en"){
 const queries=[],reads=[],exports={};
 const data={items:[{id:'review',rating:5,description:'Excellent',submitted_at:'2026-10-09T12:00:00Z',booking:{customer_name_snapshot:'Customer',service_name_snapshot:'Haircut',branch_name_snapshot:'Downtown',worker_name_snapshot:'Stylist'}}],page:1,pageSize:10,total:24,summary:{average:4.7,count:24,distribution:{1:0,2:0,3:1,4:5,5:18}}};
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>[typeof v==='function'?v():v,()=>{}]},'react-native':{View:'View',useWindowDimensions:()=>({width:390})},'../lib/i18n':{useT:()=> (s,p={})=>s.replace(/\{\{(\w+)\}\}/g,(_,k)=>String(p[k]))},'../design/theme':{useTheme:()=>({colors:{}})},'../lib/preferences':{usePreferences:fn=>fn({locale})},'../lib/session':{useSession:fn=>fn({user:{id:'actor'}}),api:{get:async(...args)=>{reads.push(args);return {data};}}},'../lib/organizations':{useOrganization:fn=>fn({organization:{id:'org'}})},'@tanstack/react-query':{useQuery:q=>{queries.push(q);return {data,isPending:false,isError:false,isFetching:false};}}};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ReviewsPanel.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,require:k=>k.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[k]??new Proxy({},{get:(_,key)=>key}))});
 return {exports,data,queries,reads,render:kind=>exports.ReviewsContent({kind,data,page:1,busy:false,onPage:()=>{}})};
}
test('branch and worker reviews display the appropriate appointment context',()=>{
 const f=fixture();assert.match(text(f.render('branches')),/Haircut\s+·\s+Stylist/);assert.doesNotMatch(text(f.render('branches')),/Downtown/);
 assert.match(text(f.render('workers')),/Haircut\s+·\s+Downtown/);assert.doesNotMatch(text(f.render('workers')),/Stylist/);
});
test('review totals and distribution use server aggregate across all pages',()=>{
 const f=fixture(),tree=f.render('branches');assert.match(text(tree),/4.7/);assert.match(text(tree),/Verified appointment reviews: 24/);
 const bars=nodes(tree).filter(n=>typeof n.type==='function'&&n.type.name==='RatingBar');assert.equal(bars.length,5);assert.equal(bars[0].props.count,18);assert.equal(bars[0].props.total,24);
 const pagination=nodes(tree).find(n=>n.type==='Pagination');assert.equal(pagination.props.hasMore,true);assert.equal(pagination.props.pageSize,10);
});
test('rating uses the selected language on screen and for screen readers',()=>{
 const tree=fixture('ru').render('branches');
 assert.match(text(tree),/4,7/);
 assert.ok(nodes(tree).some(node=>node.props.accessibilityLabel==='4,7 out of 5 stars'));
});
test('empty reviews give guidance without an empty distribution or pagination',()=>{
 const f=fixture();f.data.summary.count=0;f.data.items=[];const tree=f.render('workers');assert.match(text(tree),/No reviews yet/);assert.equal(nodes(tree).some(n=>n.type==='Pagination'),false);
});
test('reviews requests are scoped by entity, organization and actor and forward cancellation',async()=>{
 const f=fixture();f.exports.ReviewsPanel({kind:'workers',id:'worker'});const q=f.queries[0];assert.deepEqual(Array.from(q.queryKey),['org','org','workers','worker','reviews','actor',1]);
 const signal={};await q.queryFn({signal});assert.equal(f.reads[0][0],'/orgs/org/workers/worker/reviews');assert.equal(f.reads[0][1].params.pageSize,10);assert.equal(f.reads[0][1].signal,signal);
});
