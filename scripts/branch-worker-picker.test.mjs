import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('branch worker picker excludes assignments across pages, preserves pagination and locks selection',async()=>{
 let options,chosen=null,loads=0,request;
 const worker=(id,branches)=>({id,branches,user:{first_name:id,last_name:'Worker'},profession:null,avatar_url:null});
 const result={data:{pages:[{items:[worker('assigned',[{id:'branch'}])]},{items:[worker('available',[{id:'other'}])]}]},hasNextPage:true,fetchNextPage(){loads++;}};
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>[v,()=>{}],useEffect(){}},
 '@tanstack/react-query':{useInfiniteQuery:o=>{options=o;return result;}},
 '../lib/session':{useSession:f=>f({user:{id:'user'}}),api:{get:async(url,args)=>{request={url,args};return{data:{items:[],page:2,has_more:true}};}}},
 '../lib/organizations':{useOrganization:f=>f({organization:{id:'org'}}),permits:()=>true},
 '../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{}})},
 };
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/BranchWorkerPicker.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 const props={branchId:'branch',value:null,onChange:w=>chosen=w,disabled:false};
 let n=nodes(exports.BranchWorkerPicker(props));
 assert.equal(n.filter(x=>x.props.accessibilityRole==='radio').length,1);
 n.find(x=>x.props.accessibilityRole==='radio').props.onPress();assert.equal(chosen.id,'available');
 assert.ok(options.queryKey.includes('user'));assert.ok(options.queryKey.includes('branch'));
 await options.queryFn({pageParam:2,signal:'signal'});assert.equal(request.args.params.status,'active');assert.equal(request.args.signal,'signal');assert.equal(options.getNextPageParam({page:2,has_more:true}),3);
 chosen=null;n=nodes(exports.BranchWorkerPicker({...props,disabled:true}));n.find(x=>x.props.accessibilityRole==='radio').props.onPress();assert.equal(chosen,null);
 result.data.pages=[{items:[worker('assigned',[{id:'branch'}])]}];n=nodes(exports.BranchWorkerPicker(props));
 assert.equal(n.some(x=>x.props.children==="Everyone's already here"),false);
 n.find(x=>x.props.label==='Load more').props.onPress();assert.equal(loads,1);
 result.hasNextPage=false;let opened=0;
 n=nodes(exports.BranchWorkerPicker({...props,onManageTeam:()=>opened++}));
 assert.ok(n.some(x=>x.props.children==="Everyone's already here"));
 result.data.pages=[{items:[]}];n=nodes(exports.BranchWorkerPicker({...props,onManageTeam:()=>opened++}));
 assert.ok(n.some(x=>x.props.children==='No active workers yet'));
 assert.equal(n.some(x=>x.props.children==="Everyone's already here"),false);
 assert.equal(n.some(x=>x.props.children==='Pick a worker to continue'),false);
 n.find(x=>x.props.label==='Open Team').props.onPress();assert.equal(opened,1);

});
