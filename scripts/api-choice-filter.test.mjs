import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
test('excluded choices remain out of search results without hiding later pages',async()=>{
 const calls=[];const deps={
 'react/jsx-runtime':{jsx:(type,props)=>({type,props})},
 './Choice':{Choice:'Choice'},
 '../lib/organizations':{useOrganization:f=>f({organization:{id:'org'}})},
 '../lib/session':{useSession:f=>f({user:{id:'user'}}),api:{get:async(url,options)=>{calls.push(options.params);return{data:{items:[{id:'current',name:'Current'}],total:30,page_size:25}};}}},
 };
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ApiChoice.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]});
 const props={label:'Source service',url:'/services',params:{has_addons:true},excludeIds:['current'],value:null,onChange(){}};
 const tree=exports.ApiChoice(props);const page=await tree.props.load('hair',1);
 assert.equal(page.items.length,0);assert.equal(page.has_more,true);assert.equal(calls[0].has_addons,true);assert.equal(calls[0].search,'hair');
 const unfiltered=exports.ApiChoice({...props,excludeIds:[]});assert.notDeepEqual(tree.props.queryKey,unfiltered.props.queryKey);
 const result=await unfiltered.props.load('',2);assert.equal(result.items[0].id,'current');assert.equal(result.has_more,false);
});
