import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children),...nodes(x.props.actions)]:[];
function load(path,deps,extra='') { const exports={}; vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,Intl,require:key=>{ if (key.endsWith('/usePaginatedQuery')) return paginatedQueryMock(deps); if(key in deps)return deps[key];return new Proxy({},{get:(_,k)=>k}); }});return exports; }
function fixture({creating=true,matching=false,entries=[],initialFilters}={}) {
 let listState={items:entries,total:entries.length,isFetching:false,isSuccess:true};
 let cursor=0,actor={id:'u'},org={id:'o'},allowed=true,mode='management',outcome=async()=>({data:{}}),dirty=null;
 const cells=[],effects=[],writes=[],routes=[],queries=[],leaves=[];
 const react={
  useState(initial){const i=cursor++;if(!(i in cells))cells[i]=typeof initial==='function'?initial():initial;return[cells[i],v=>{cells[i]=typeof v==='function'?v(cells[i]):v;}];},
  useRef(initial){const i=cursor++;if(!(i in cells))cells[i]={current:initial};return cells[i];},
  useEffect(fn,deps){const i=cursor++,old=cells[i];if(!old||deps.some((v,j)=>v!==old[j])){cells[i]=deps;effects.push(fn);}},
 };
 const useOrganization=Object.assign(fn=>fn({organization:org}),{getState:()=>({organization:org,mode})});
 const useSession=Object.assign(fn=>fn({user:actor}),{getState:()=>({user:actor})});
 const api=Object.fromEntries(['post','patch'].map(method=>[method,async(...args)=>{writes.push({method,args});return outcome();}]));
 const query={useQueryClient:()=>({invalidateQueries:async()=>{}}),useQuery:o=>{queries.push(o);return{data:{items:listState.items,total:listState.total},isPending:false,isFetching:listState.isFetching,isSuccess:listState.isSuccess,refetch:async()=>({isSuccess:listState.isSuccess,isError:!listState.isSuccess,data:{items:listState.items,total:listState.total}})};}};
 const unsaved={useUnsavedChanges:value=>{dirty=value;}};
 const session={api,useSession,errorText:(e,f)=>e?.message||f};const organizations={useOrganization,permits:()=>allowed};
 const deps={react,'react/jsx-runtime':{jsx,jsxs:jsx},'@tanstack/react-query':query,'../lib/session':session,'../lib/organizations':organizations,
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},'../design/theme':{useTheme:()=>({colors:{}})},
 '../hooks/useUnsavedChanges':unsaved,'../lib/unsavedChanges':{requestLeave:fn=>{leaves.push(fn);}},
 '../lib/bookingCalendar':load('src/lib/bookingCalendar.ts',{}),'expo-router':{router:{replace:r=>routes.push(r),push:r=>routes.push(r),back:()=>routes.push('back'),canGoBack:()=>true}},
 'react-native':{View:'View',Pressable:'Pressable'},
 };
 deps['../hooks/useWorkspaceAction']=load('src/hooks/useWorkspaceAction.ts',{react,'@tanstack/react-query':query,'../lib/session':session,'../lib/organizations':organizations,'../lib/validationError':{LocalValidationError:class extends Error{}},'./useUnsavedChanges':unsaved});
 const {TestContent,TestMatch}=load('src/components/Waitlist.tsx',deps,'\nexports.TestContent=Content;exports.TestMatch=MatchBooking;');
 const render=()=>{cursor=0;const tree=nodes(matching?TestMatch({entryId:'entry',action:deps['../hooks/useWorkspaceAction'].useWorkspaceAction(['CREATE_BOOKING'])}):TestContent({creating,initialFilters,onReview:()=>routes.push("review-refreshed")}));const children=tree.filter(n=>n.type===TestMatch).flatMap(n=>nodes(TestMatch(n.props)));effects.splice(0).forEach(fn=>fn());return [...tree,...children];};
 const field=label=>{const n=render().find(n=>n.props.label===label);assert.ok(n,label);return n;};
 const change=(label,v)=>{const n=field(label);(n.props.onChange??n.props.onChangeText)(v);};
 const press=label=>field(label).props.onPress();
 return{render,field,change,press,writes,routes,queries,leaves,setList:next=>{listState={...listState,...next};},outcome:fn=>{outcome=fn;},revoke:()=>{allowed=false;},switchOrg:()=>{org={id:'other'};},switchUser:()=>{actor={id:'other'};},workerMode:()=>{mode='worker';},get dirty(){return dirty;}};
}
const flush=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
const seed=f=>{f.change('Branch',{id:'b',label:'Branch',timezone:'UTC'});f.change('Customer',{id:'c',label:'Customer'});f.change('Service',{id:'s',label:'Service',kind:'APPOINTMENT'});};
test('waitlist dates enforce valid calendar dates and inclusive90-day limit before sending',async()=>{
 const f=fixture();seed(f);const from=f.field('From date').props.value;
 const plus=days=>new Date(Date.parse(from+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
 for(const through of ['2099-02-31',plus(90),'']){f.change('Through date',through);assert.equal(f.field('Add to waitlist').props.disabled,true);f.press('Add to waitlist');await flush();assert.equal(f.writes.length,0);}
 f.change('Through date',plus(89));assert.equal(f.field('Add to waitlist').props.disabled,false);
 f.press('Add to waitlist');await flush();f.render();assert.equal(f.writes.length,1);assert.equal(f.writes[0].args[1].auto_offer,false);assert.equal(f.dirty,null);assert.deepEqual(f.routes,['/waitlist']);
});
test('waitlist requires class session and changing branch clears dependent selections',()=>{
 const f=fixture();seed(f);f.change('Service',{id:'s',label:'Class',kind:'CLASS'});assert.equal(f.field('Add to waitlist').props.disabled,true);
 f.change('Class session',{id:'session',label:'Class',detail:f.field('From date').props.value});assert.equal(f.field('Add to waitlist').props.disabled,false);
 f.change('Branch',{id:'b2',timezone:'UTC'});assert.equal(f.field('Service').props.value,null);assert.equal(f.field('Add to waitlist').props.disabled,true);
});
test('waitlist draft back is guarded and pending create is single flight',async()=>{
 const f=fixture();seed(f);assert.ok(f.dirty);f.press('Back');assert.equal(f.routes.length,0);assert.equal(f.leaves.length,1);
 let resolve;f.outcome(()=>new Promise(r=>resolve=r));const submit=f.field('Add to waitlist').props.onPress;submit();submit();assert.equal(f.writes.length,1);assert.equal(f.field('Back').props.disabled,true);assert.equal(f.field('From date').props.disabled,true);
 resolve({data:{}});await flush();f.render();assert.deepEqual(f.routes,['/waitlist']);
});
for(const transition of ['revoke','switchOrg','switchUser','workerMode'])test(`waitlist create rejects stale ${transition} and ignores late result`,async()=>{
 const f=fixture();seed(f);const submit=f.field('Add to waitlist').props.onPress;f[transition]();submit();await flush();assert.equal(f.writes.length,0);
 const g=fixture();seed(g);let resolve;g.outcome(()=>new Promise(r=>resolve=r));g.press('Add to waitlist');g[transition]();resolve({data:{}});await flush();g.render();assert.equal(g.routes.length,0);
});
test('waitlist validation keeps draft correctable while unknown outcomes block replay',async()=>{
 const f=fixture();seed(f);f.outcome(async()=>{throw Object.assign(new Error('Invalid request'),{response:{status:422}});});f.press('Add to waitlist');await flush();assert.equal(f.field('Add to waitlist').props.disabled,false);assert.equal(f.field('Customer').props.value.id,'c');
 f.outcome(async()=>{throw Error('Network');});f.press('Add to waitlist');await flush();assert.equal(f.field('Add to waitlist').props.disabled,true);f.press('Add to waitlist');await flush();assert.equal(f.writes.length,2);
});
test('waitlist status and branch changes reset pagination and update query scope',()=>{
 const f=fixture({creating:false});f.render().find(n=>n.type==='Pagination').props.onChange(3);f.change('Status','BOOKED');let q=f.queries.at(-1);f.render();q=f.queries.at(-1);assert.equal(q.queryKey[3],1);assert.equal(q.queryKey[4],'BOOKED');
 f.change('Branch',{id:'b',timezone:'UTC'});f.render();assert.equal(f.queries.at(-1).queryKey[5],'b');f.press('All branches');f.render();assert.equal(f.queries.at(-1).queryKey[5],undefined);
});
test('linking a matching booking uses permission-checked single-flight writes',async()=>{
 const f=fixture({matching:true});f.change('Link an existing matching booking',{id:'booking',label:'Booking'});
 let resolve;f.outcome(()=>new Promise(r=>resolve=r));const submit=f.field('Mark booked').props.onPress;submit();submit();assert.equal(f.writes.length,1);assert.equal(f.field('Mark booked').props.disabled,true);
 assert.equal(f.writes[0].args[1].booking_id,'booking');resolve({data:{}});await flush();
 const g=fixture({matching:true});g.change('Link an existing matching booking',{id:'booking'});const stale=g.field('Mark booked').props.onPress;g.revoke();stale();await flush();assert.equal(g.writes.length,0);
});


test('workflow picker forwards disabled state without changing selection contract',()=>{
 const {WorkflowPicker}=load('src/components/WorkflowControls.tsx',{'react/jsx-runtime':{jsx,jsxs:jsx},'./Choice':{Choice:'Choice'}});
 const value={id:'b',label:'Branch'},onChange=()=>{};
 for(const disabled of [false,true]){const tree=WorkflowPicker({orgId:'o',kind:'branch',label:'Branch',value,onChange,disabled});assert.equal(tree.props.disabled,disabled);assert.equal(tree.props.value,value);assert.equal(tree.props.onChange,onChange);}
});

test('waitlist removal is single flight and rejects a revoked permission',async()=>{
 const entry={id:'e',status:'WAITING',starts_after:'2027-01-01T12:00:00Z',starts_before:'2027-01-02T12:00:00Z',customer:{first_name:'Alex'},service:{name:'Service'},branch:{name:'Branch',timezone:'UTC'}};
 const f=fixture({creating:false,entries:[entry]});let resolve;f.outcome(()=>new Promise(r=>resolve=r));const remove=f.field('Remove from waitlist').props.onPress;remove();remove();assert.equal(f.writes.length,1);assert.equal(f.field('Remove from waitlist').props.disabled,true);resolve({data:{}});await flush();
 const g=fixture({creating:false,entries:[entry]});const stale=g.field('Remove from waitlist').props.onPress;g.revoke();stale();await flush();assert.equal(g.writes.length,0);
});


const waitingRow={id:'e',status:'WAITING',starts_after:'2027-01-01T12:00:00Z',starts_before:'2027-01-02T12:00:00Z',customer:{first_name:'Alex'},service:{name:'Service'},branch:{name:'Branch',timezone:'UTC'}};
for(const first of ['remove','link'])test(`waitlist ${first} blocks the competing row action before rerender`,async()=>{
 const f=fixture({creating:false,entries:[waitingRow]});f.change('Link an existing matching booking',{id:'booking'});
 const remove=f.field('Remove from waitlist').props.onPress,link=f.field('Mark booked').props.onPress;
 let resolve;f.outcome(()=>new Promise(r=>resolve=r));
 (first==='remove'?remove:link)();(first==='remove'?link:remove)();
 assert.equal(f.writes.length,1);assert.equal(f.writes[0].args[1].status,first==='remove'?'CANCELLED':'BOOKED');
 assert.equal(f.field('Remove from waitlist').props.disabled,true);assert.equal(f.field('Mark booked').props.disabled,true);assert.equal(f.field('Link an existing matching booking').props.disabled,true);
 resolve({data:{}});await flush();
});

test('uncertain row mutation blocks both actions and exposes recovery outside the collapsed match panel',async()=>{
 const f=fixture({creating:false,entries:[waitingRow]});f.change('Link an existing matching booking',{id:'booking'});
 f.outcome(async()=>{throw Error('Lost result');});f.press('Mark booked');await flush();
 const tree=f.render(),feedback=tree.filter(n=>n.type==='ActionFeedback');assert.equal(feedback.length,1);assert.equal(feedback[0].props.action.uncertain,true);
 assert.equal(f.field('Remove from waitlist').props.disabled,true);assert.equal(f.field('Mark booked').props.disabled,true);f.press('Remove from waitlist');await flush();assert.equal(f.writes.length,1);
});

for(const operation of ['Remove from waitlist','Mark booked'])test(`last-page ${operation} recovers after a successful settled list refresh`,async()=>{
 const f=fixture({creating:false,entries:[waitingRow]});f.setList({total:26});f.render().find(n=>n.type==='Pagination').props.onChange(2);
 if(operation==='Mark booked')f.change('Link an existing matching booking',{id:'booking'});
 f.press(operation);await flush();
 f.setList({items:[],total:25,isFetching:true});f.render();assert.equal(f.render().find(n=>n.type==='Pagination').props.page,2);
 f.setList({isFetching:false,isSuccess:false});f.render();assert.equal(f.render().find(n=>n.type==='Pagination').props.page,2);
 f.setList({isSuccess:true});f.render();assert.equal(f.render().find(n=>n.type==='Pagination').props.page,1);
 assert.equal(f.queries.at(-1).queryKey[3],1);
});


test('selected class date must remain inside the edited waitlist window',async()=>{
 const f=fixture();seed(f);f.change('Service',{id:'s',label:'Class',kind:'CLASS'});
 const today=f.field('From date').props.value;
 const plus=days=>new Date(Date.parse(today+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
 f.change('Class session',{id:'session',label:'Class',detail:plus(2)});
 assert.equal(f.field('Add to waitlist').props.disabled,false);
 f.change('Through date',plus(1));assert.equal(f.field('Add to waitlist').props.disabled,true);
 f.press('Add to waitlist');await flush();assert.equal(f.writes.length,0);
 f.change('From date',today);assert.equal(f.field('Add to waitlist').props.disabled,true);
 f.change('Through date',plus(3));assert.equal(f.field('Add to waitlist').props.disabled,false);
 f.change('From date',plus(3));assert.equal(f.field('Add to waitlist').props.disabled,true);
 f.press('Add to waitlist');await flush();assert.equal(f.writes.length,0);
 f.change('From date',plus(2));assert.equal(f.field('Add to waitlist').props.disabled,false);
 f.press('Add to waitlist');await flush();assert.equal(f.writes.length,1);assert.equal(f.writes[0].args[1].class_session_id,'session');
});


test('invalid waitlist window gives an accessible error beside the disabled action',()=>{const f=fixture();seed(f);f.change('Through date','2099-02-31');const hint=f.render().find(n=>n.props.children==='Choose a future waitlist window of at most 90 days.');assert.equal(hint.props.accessibilityRole,'alert');assert.equal(f.field('Add to waitlist').props.disabled,true);});
test('uncertain waitlist creation offers guarded list inspection instead of an ineffective refresh',async()=>{const f=fixture();seed(f);f.outcome(async()=>{throw Error('Lost response');});f.press('Add to waitlist');await flush();const link=f.field('View waitlist');assert.equal(link.props.disabled,false);const feedback=f.render().find(n=>n.type==='ActionFeedback');assert.equal(feedback.props.action.uncertain,false);link.props.onPress();assert.equal(f.routes.length,0);assert.equal(f.leaves.length,1);f.leaves[0]();assert.deepEqual(f.routes,['/waitlist']);assert.equal(f.writes.length,1);});
test('class session outside the edited window exposes the same actionable date error',()=>{const f=fixture();seed(f);f.change('Service',{id:'class',kind:'CLASS'});const from=f.field('From date').props.value;const plus=n=>new Date(Date.parse(from+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);f.change('Class session',{id:'session',detail:plus(2)});f.change('From date',from);f.change('Through date',plus(1));const hint=f.render().find(n=>n.props.children==='Choose a future waitlist window of at most 90 days.');assert.equal(hint.props.accessibilityRole,'alert');});

for(const success of [false,true])test(`uncertain row review ${success?'succeeds':'fails'} without replaying the write`,async()=>{
 const f=fixture({creating:false,entries:[waitingRow]});f.outcome(async()=>{throw Error('Lost result')});f.press('Remove from waitlist');await flush();f.setList({isSuccess:success});
 const feedback=f.render().find(n=>n.type==='ActionFeedback');assert.ok(feedback.props.recoveryMessage.includes('current requests'));assert.equal(feedback.props.recoveryMessage.includes('close this form'),false);
 await feedback.props.action.refresh();assert.equal(f.writes.length,1);assert.deepEqual(f.routes,success?['review-refreshed']:[]);
});

test('reviewed waitlist remount preserves branch/status/page filters without retaining row action state',()=>{
 const f=fixture({creating:false,entries:[waitingRow],initialFilters:{branch:{id:'b',label:'Selected branch',timezone:'UTC'},status:'CANCELLED',page:2}});f.setList({total:50});assert.equal(f.field('Branch').props.value.id,'b');assert.equal(f.field('Status').props.value,'CANCELLED');assert.equal(f.render().find(n=>n.type==='Pagination').props.page,2);
});
