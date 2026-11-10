import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('empty later service-history page keeps navigation back after totals shrink',()=>{
 let changed;
 const exports={},q={data:{items:[],total:0,has_more:false},displayPage:2,isPending:false,isFetching:false,changePage:p=>changed=p};
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>[v,()=>{}]},
 '../hooks/usePaginatedQuery':{usePaginatedQuery:()=>q},
 'react-native':{View:'View',useWindowDimensions:()=>({width:390})},
 '../lib/organizations':{useOrganization:fn=>fn({organization:{id:'org'}})},
 '../lib/session':{useSession:fn=>fn({user:{id:'user'}})},
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},
 '../design/theme':{useTheme:()=>({colors:{}}),fonts:{}}
 };
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ServiceAuditHistory.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const tree=nodes(exports.ServiceAuditHistory({id:'service',currency:'USD'}));
 assert.ok(tree.some(x=>x.type==='EmptyState'));
 const pager=tree.find(x=>x.type==='Pagination');assert.ok(pager);assert.equal(pager.props.page,2);
 pager.props.onChange(1);assert.equal(changed,1);
});
