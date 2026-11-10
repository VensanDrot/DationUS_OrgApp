import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
function fixture() {
 let cursor=0, slots=[], query={}, user={id:'owner'}, org={id:'org',branch_scope:null}, options, retries=0, selected=[];
 const react={
  useState(init){const i=cursor++;if(!(i in slots))slots[i]=init;return [slots[i],value=>{slots[i]=value;}];},
  useMemo(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,j)=>v!==slots[i].deps[j]))slots[i]={deps,value:fn()};return slots[i].value;},
 };
 const deps={react,'@tanstack/react-query':{useQuery:o=>{options=o;return {...query,refetch:()=>{retries++;}};}},'../lib/session':{useSession:fn=>fn({user})},'../lib/organizations':{useOrganization:fn=>fn({organization:org})}};
 const load=file=>{const exports={};runInNewContext(ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:key=>deps[key]});return exports;};
 deps['./useSuccessfulPage']=load('../src/hooks/useSuccessfulPage.ts');
 const {usePaginatedQuery}=load('../src/hooks/usePaginatedQuery.ts');
 return {render(page=1,scope='list',enabled=true){cursor=0;return usePaginatedQuery({queryKey:['org','org',scope,page],enabled},page,n=>selected.push(n),scope);},set:q=>query=q,identity:()=>user={id:'other'},rename:()=>org={...org,company_name:"Renamed"},restrict:()=>org={...org,branch_scope:['restricted']},get retries(){return retries;},selected,get options(){return options;}};
}
const ok=data=>({data,isSuccess:true,isFetching:false,isPending:false,isLoading:false,error:null});
const pending={data:undefined,isSuccess:false,isFetching:true,isPending:true,isLoading:true,error:null};
test('real query hook keeps data and page while loading/failing then advances together',()=>{
 const f=fixture(), first={total:48,items:['a']}, second={total:49,items:['b']};f.set(ok(first));assert.equal(f.render().displayPage,1);
 f.set(pending);let r=f.render(2);assert.equal(r.data,first);assert.equal(r.displayPage,1);assert.equal(r.isPending,false);r.changePage(2);assert.equal(f.retries,0);
 f.set({...pending,isFetching:false,error:new Error('offline')});r=f.render(2);assert.equal(r.data,first);assert.equal(r.displayPage,1);r.changePage(2);assert.equal(f.retries,1);r.changePage(3);assert.deepEqual(f.selected,[3]);
 f.set(ok(second));r=f.render(2);assert.equal(r.data,second);assert.equal(r.displayPage,2);
});
test('scope, actor, permission changes and disabled queries cannot retain former rows',()=>{
 for(const change of ['scope','actor','permission','disabled']){const f=fixture();f.set(ok({total:8}));f.render();f.set(pending);if(change==='actor')f.identity();if(change==='permission')f.restrict();const r=f.render(2,change==='scope'?'different':'list',change!=='disabled');assert.equal(r.data,undefined,change);}
});
test('query cache keys include actor and permission context',()=>{
 const f=fixture();f.set(pending);f.render();const before=JSON.stringify(f.options.queryKey);f.identity();f.render();assert.notEqual(JSON.stringify(f.options.queryKey),before);const next=JSON.stringify(f.options.queryKey);f.restrict();f.render();assert.notEqual(JSON.stringify(f.options.queryKey),next);
});
test('placeholder data and failed authorization never become successful displayed results',()=>{
 const f=fixture();const first={total:5};f.set(ok(first));f.render();f.set({...ok({total:99}),isPlaceholderData:true});assert.equal(f.render(2).data,first);
 f.set({...pending,isFetching:false,error:{response:{status:403}}});assert.equal(f.render(2).data,undefined);
});
test('server-clamped successful page is shown instead of an out-of-range request',()=>{
 const f=fixture();f.set(ok({page:2,total:22}));assert.equal(f.render(5).displayPage,2);
});

test('cached first render remains pending until its fresh read can be displayed',()=>{
 const f=fixture(),cached={items:['cached'],total:1};f.set({...ok(cached),isFetching:true});let r=f.render();assert.equal(r.data,undefined);assert.equal(r.isPending,true);assert.equal(r.isLoading,true);assert.equal(r.isSuccess,false);assert.equal(r.status,'pending');
 f.set(ok(cached));r=f.render();assert.equal(r.data,cached);assert.equal(r.isPending,false);assert.equal(r.isSuccess,true);
 f.set({...ok(cached),isFetching:true});r=f.render();assert.equal(r.data,cached);assert.equal(r.isPending,false);
});
test('hidden failed data remains an error rather than an endless loading state',()=>{
 const f=fixture();f.set({...ok({items:[]}),isSuccess:false,isError:true,status:'error',error:{response:{status:403}}});const r=f.render();assert.equal(r.data,undefined);assert.equal(r.isPending,false);assert.equal(r.isLoading,false);assert.equal(r.isSuccess,false);assert.equal(r.status,'error');
});

test('cosmetic organization edits keep paginated cache and settled rows; access changes still separate keys',()=>{
 const f=fixture();f.set(ok({items:['retained'],total:1}));f.render();const key=JSON.stringify(f.options.queryKey);
 f.rename();f.set(pending);const view=f.render();assert.deepEqual(view.data.items,['retained']);assert.equal(JSON.stringify(f.options.queryKey),key);
 f.restrict();assert.equal(f.render().data,undefined);assert.notEqual(JSON.stringify(f.options.queryKey),key);
});
