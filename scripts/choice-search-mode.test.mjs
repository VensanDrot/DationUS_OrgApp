import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children),...nodes(n.props.ListHeaderComponent)]:[];
test('non-searchable choices load immediately without a search field; searchable choices retain the search gate',()=>{
 let query;
 let result={data:{items:[]}};
 const deps={react:{useState:v=>[v,()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',FlatList:'FlatList'},'react-native-safe-area-context':{SafeAreaView:'SafeAreaView'},'@tanstack/react-query':{useQuery:q=>{query=q;return result;}},'./ui':{Label:'Label',Muted:'Muted',Button:'Button'},'./Field':{Field:'Field'},'../design/theme':{useTheme:()=>({colors:{}})},'../lib/i18n':{useT:()=>s=>s},'../lib/session':{errorText:()=> 'offline'},'./ListControls':{Pagination:'Pagination'},'./LoadingState':{LoadingState:'LoadingState'},'lucide-react-native':{},'../design/motion':{}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/Choice.tsx','utf8')+'\nexport {Choices};',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>k.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[k])});
 const props={label:'Booking',value:null,queryKey:['matches'],minSearchLength:2,load:async()=>({items:[],has_more:false}),onChange(){},close(){}};
 let tree=nodes(exports.Choices({...props,searchable:false}));
 assert.equal(query.enabled,true);assert.equal(tree.some(n=>n.type==='Field'),false);
 tree=nodes(exports.Choices(props));assert.equal(query.enabled,false);assert.equal(tree.some(n=>n.type==='Field'),true);
 const empty=options=>nodes(exports.Choices({...props,searchable:false,emptyMessage:'Schedule the complete course first',...options})).find(n=>n.type==='FlatList').props.ListEmptyComponent;
 assert.equal(empty().props.children,'Schedule the complete course first');
 result={data:{items:[],has_more:true}};
 assert.equal(empty().props.children,'No results found.');
 result={isFetching:true};assert.equal(empty(),null);
 result={error:new Error('offline')};assert.equal(empty(),null);

});
