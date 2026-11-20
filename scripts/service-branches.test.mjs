import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function fixture(locale){
 const catalog=locale?JSON.parse(readFileSync(`src/locales/${locale}.json`,'utf8')):null;
 const translate=(key,values={})=>Object.entries(values).reduce((text,[name,value])=>text.replaceAll(`{{${name}}}`,String(value)),catalog?.[key]??key);
 let index=0, allowed=true, canRead=true, hold, readError=null;
 const states=[], requests=[], queries=[];
 const org={id:'org',branch_scope:null}, user={id:'user'}, context={organization:org,mode:'management'}, session={user};
 let service={id:'service',duration_minutes:30,branch_services:[{id:'a',branch_id:'active',is_active:true,branch:{id:'active',name:'Active branch'}},{id:'i',branch_id:'inactive',is_active:false,branch:{id:'inactive',name:'Inactive branch'}}]};
 let latest=service;
 const data={pages:[{items:[{id:'active',name:'Active branch'},{id:'inactive',name:'Inactive branch'},{id:'new',name:'New branch'}],has_more:true}]};
 class LocalValidationError extends Error {}
 const deps={
  axios:{isAxiosError:e=>!!e?.isAxiosError},
  react:{useCallback:fn=>fn,useLayoutEffect:fn=>fn(),useRef:init=>{const i=index++;if(!(i in states))states[i]={current:init};return states[i];},useState:init=>{const i=index++; if(!(i in states))states[i]=typeof init==='function'?init():init; return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]}},
  'react/jsx-runtime':{jsx,jsxs:jsx},
  'react-native':{View:'View',Image:'Image'},
  '../design/theme':{useTheme:()=>({colors:{success:'#008800'}})},
  '../lib/i18n':{useT:()=>translate},
  '../lib/validationError':{LocalValidationError},
  '../lib/organizations':{useOrganization:Object.assign(f=>f(context),{getState:()=>context}),permits:(_o,p)=>p.includes('VIEW_BRANCHES')?canRead:allowed},
  '../lib/session':{useSession:Object.assign(f=>f({user}),{getState:()=>session}),errorText:e=>e.message,api:{
   get:async(...args)=>{requests.push(['get',...args]);if(hold)await hold;return{data:args[0].endsWith('/branches')?data.pages[0]:latest}},
   post:async(...args)=>requests.push(['post',...args]),patch:async(...args)=>requests.push(['patch',...args]),delete:async(...args)=>requests.push(['delete',...args]),
  }},
  '@tanstack/react-query':{useInfiniteQuery:q=>{queries.push(q);return{data,error:readError,isPending:false,hasNextPage:true,fetchNextPage:()=>requests.push(['next'])}}},
 };
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ServiceBranches.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,p)=>p})});
 const render=()=>{index=0;return nodes(exports.ServiceBranches({service}))};
 const click=(label,index=0)=>render().filter(n=>n.type==='Button'&&n.props.label===label).at(index).props.onPress();
 const form=()=>render().find(n=>n.type==='FormSheet').props;
 return{render,click,form,requests,queries,service,org,user,session,setRead:v=>canRead=v,setReadError:v=>readError=v,setAllowed:v=>allowed=v,setLatest:v=>latest=v,setService:v=>service=v,hold:p=>hold=p};
}
test('service branch rows expose direct lifecycle actions and paginated scoped reads',async()=>{
 const f=fixture();const n=f.render();
 assert.deepEqual(n.filter(n=>n.type==='Button').map(n=>n.props.label),['Deactivate','Remove','Activate','Remove','Add','Load more']);
 const q=f.queries.at(-1),signal=new AbortController().signal;await q.queryFn({signal,pageParam:2});
 assert.equal(f.requests[0][2].params.page,2);assert.equal(f.requests[0][2].signal,signal);assert.ok(q.queryKey.includes('user'));assert.ok(q.queryKey.includes('org'));
 assert.equal(q.getNextPageParam({has_more:true},[{},{}]),3);assert.equal(q.getNextPageParam({has_more:false},[{}]),undefined);
 f.org.branch_scope=['active'];assert.equal(f.render().filter(n=>n.type==='Button'&&n.props.label==='Add').length,0);
 f.setAllowed(false);assert.equal(f.render().filter(n=>n.type==='Button'&&n.props.label==='Remove').length,0);
 f.setRead(false);f.render();assert.equal(f.queries.at(-1).enabled,false);
});
test('branch assignment, activation, deactivation and removal use separate audited payloads',async()=>{
 for(const [label,values,method,body] of [
  ['Add',{},'post',{branch_id:'new',confirmation:true}],
  ['Activate',{activation_mode:'START_FRESH'},'patch',{is_active:true,activation_mode:'START_FRESH'}],
  ['Deactivate',{reason:' seasonal '},'patch',{is_active:false,reason:'seasonal'}],
  ['Remove',{reason:' closed '},'delete',{data:{reason:'closed'}}],
 ]){const f=fixture();f.click(label);await f.form().write(values);const req=f.requests.at(-1);assert.equal(req[0],method);assert.deepEqual(JSON.parse(JSON.stringify(req[2])),body);}
 const f=fixture();f.click('Deactivate');await assert.rejects(f.form().write({reason:' '}),/Reason/);assert.equal(f.requests.filter(r=>r[0]!=='get').length,0);
});
test('access changes and stale attachments during confirmation prevent writes',async()=>{
 for(const mutate of [f=>f.org.branch_scope=[],f=>f.session.user={id:'other'},f=>f.setAllowed(false),f=>f.setLatest({...f.service,branch_services:[]})]){
  const f=fixture();f.click('Deactivate');let release;f.hold(new Promise(r=>release=r));const p=f.form().write({reason:'test'});mutate(f);release();await assert.rejects(p);assert.equal(f.requests.filter(r=>r[0]!=='get').length,0);
 }
 const f=fixture();f.click('Activate');await assert.rejects(f.form().write({activation_mode:'invalid'}),/valid option/);
});

test('an open confirmation retains the attachment reviewed before a background refresh',async()=>{
 for(const label of ['Remove','Deactivate','Activate','Add']) {
  const f=fixture();f.click(label);
  const branchId=label==='Activate'?'inactive':label==='Add'?'new':'active';
  const replacement={id:'replacement',branch_id:branchId,is_active:label!=='Activate',branch:{id:branchId,name:'Refreshed branch'}};
  const refreshed={...f.service,branch_services:[...f.service.branch_services.filter(b=>b.branch_id!==branchId),replacement]};
  f.setService(refreshed);f.setLatest(refreshed);
  await assert.rejects(f.form().write({reason:'test',activation_mode:'RESTORE'}),/changed/);
  assert.equal(f.requests.filter(r=>r[0]!=='get').length,0);
  f.form().onClose();f.click(label==='Add'?'Remove':label,label==='Add'?-1:0);
  await f.form().write({reason:'test',activation_mode:'RESTORE'});
  assert.equal(f.requests.filter(r=>r[0]!=='get').length,1);
  assert.ok(f.requests.at(-1)[1].endsWith('/branches/'+branchId));
 }
});


test('branch durations use localized units and a complete translated sentence',()=>{
 for(const [locale,expected] of [['en','1 hr 30 min at this branch'],['es','1 h 30 min en esta sucursal'],['ru','1 ч 30 мин в этом филиале']]){
  const f=fixture(locale);f.service.duration_minutes=90;
  assert.ok(f.render().some(n=>n.props.children===expected),locale);
  f.service.branch_services[0].duration_override_minutes=45;
  const unit=locale==='ru'?'мин':'min';
  const tail=locale==='ru'?'в этом филиале':locale==='es'?'en esta sucursal':'at this branch';
  assert.ok(f.render().some(n=>n.props.children===`45 ${unit} ${tail}`),locale);
 }
});

test('lookup read failure during lifecycle preflight prevents the later write',async()=>{
 const f=fixture();f.click('Deactivate');let release;f.hold(new Promise(r=>release=r));const pending=f.form().write({reason:'QA current read check'});f.setReadError({isAxiosError:true,message:'Read failed',response:{status:503}});f.render();release();await assert.rejects(pending,/Unable to load/);assert.equal(f.requests.filter(r=>r[0]!=='get').length,0);
});

test('reversible deactivation is outlined while removal remains destructive',()=>{
 const tree=fixture().render();
 assert.equal(tree.find(n=>n.type==='Button'&&n.props.label==='Deactivate').props.variant,'outline');
 for(const button of tree.filter(n=>n.type==='Button'&&n.props.label==='Remove'))assert.equal(button.props.variant,'danger');
});
