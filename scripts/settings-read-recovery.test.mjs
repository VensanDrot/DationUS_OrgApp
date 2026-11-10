import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import vm from'node:vm';import ts from'typescript';
const jsx=(type,props,key)=>({type,props,key});const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(){let cursor=0;const state=[],cleanups=[];const query={data:{id:'org',company_name:'Private org',updated_at:'v1'},error:null,isError:false,isPending:false,refetch:async()=>{query.error=null;query.isError=false;}};let actor={id:'actor'},organization={id:'org',branch_scope:null,effective_permissions:['MANAGE_ORG_SETTINGS']};const entries={};const session=fn=>fn({user:actor});session.getState=()=>({user:actor});const access=fn=>fn({organization});access.getState=()=>({organization,mode:'management'});const deps={react:{useState:init=>{const i=cursor++;if(!(i in state))state[i]=typeof init==='function'?init():init;return[state[i],v=>state[i]=typeof v==='function'?v(state[i]):v]},useRef:init=>{const i=cursor++;return state[i]??(state[i]={current:init})},useLayoutEffect:fn=>{const cleanup=fn();if(cleanup)cleanups.push(cleanup)}},axios:{isAxiosError:e=>!!e?.isAxiosError},'react/jsx-runtime':{jsx,jsxs:jsx},'expo-router':{useLocalSearchParams:()=>({})},'@tanstack/react-query':{useQuery:()=>query},'../hooks/useRouteTab':{useRouteTab(){}},'../lib/unsavedChanges':{useUnsavedStore:fn=>fn({entries}),requestLeave:fn=>fn()},'../lib/session':{useSession:session,errorText:e=>e?.message},'../lib/organizations':{useOrganization:access,permits:()=>true},'../lib/i18n':{useT:()=>s=>s},'../components/SettingsReadContext':{SettingsReadContext:{Provider:'SettingsReadProvider'}}};const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/organization-settings.tsx','utf8')+'\nexports.Content=Content;',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});const render=()=>{cursor=0;return nodes(exports.Content({orgId:'org'}));};return{query,entries,render,setActor:x=>actor=x,unmount:()=>cleanups.forEach(fn=>fn())};}
test('settings cached403 hides orgname/forms while Retry remains reachable',async()=>{const f=fixture();f.render();f.query.error={isAxiosError:true,response:{status:403},message:'Denied'};f.query.isError=true;const tree=f.render();assert.equal(tree.some(n=>['IdentityForm','OrganizationPayments','OrganizationTranslations'].includes(n.type)),false);assert.equal(tree.some(n=>String(n.props.description).includes('Private org')),false);await tree.find(n=>n.type==='ErrorState').props.onRetry();assert.ok(f.render().some(n=>n.type==='IdentityForm'));});
test('settings cached503 retains baseline but blocks mutations until Retry',async()=>{const f=fixture();f.render();f.query.error={isAxiosError:true,response:{status:503},message:'Offline'};f.query.isError=true;const tree=f.render();const gate=tree.find(n=>n.type==='SettingsReadProvider');assert.ok(gate);assert.equal(gate.props.value.blocked,true);assert.ok(tree.some(n=>n.type==='IdentityForm'));await tree.find(n=>n.type==='ErrorState').props.onRetry();assert.equal(f.render().find(n=>n.type==='SettingsReadProvider').props.value.blocked,false);});
test('dirty settings retain their baseline after background refresh until explicit review',()=>{const f=fixture();f.render();f.entries.draft={dirty:true,busy:false};f.query.data={...f.query.data,company_name:'Server changed',updated_at:'v2'};const tree=f.render();assert.equal(tree.find(n=>n.type==='IdentityForm').props.org.company_name,'Private org');assert.equal(tree.find(n=>n.type==='SettingsReadProvider').props.value.blocked,true);tree.find(n=>n.type==='Button'&&n.props.label==='Discard changes').props.onPress();assert.equal(f.render().find(n=>n.type==='IdentityForm').props.org.company_name,'Server changed');});
test('settings mutation guard rejects an unmounted or switched account',()=>{const f=fixture();f.render();const guard=f.render().find(n=>n.type==='SettingsReadProvider').props.value;assert.doesNotThrow(()=>guard.assertCurrent());f.setActor({id:'other'});assert.throws(()=>guard.assertCurrent());f.setActor({id:'actor'});f.unmount();assert.throws(()=>guard.assertCurrent());});

function mutationFixture() {
 let blocked=false, writes=0, configured;
 const read={blocked:false,assertCurrent(){if(blocked)throw Error('blocked');},acceptBaseline(){}};
 const deps={react:{createContext:()=>({}),useContext:()=>read},'@tanstack/react-query':{useMutation:options=>{configured=options;return{isPending:false};}}};const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/components/SettingsReadContext.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:k=>deps[k]});
 return {setBlocked(value){blocked=value;read.blocked=value;},build(write){return exports.useSettingsMutation({mutationFn:async()=>{writes++;return write?.()??'saved';}});},run:()=>configured.mutationFn(undefined,{}),writes:()=>writes};
}
test('guarded settings mutation refuses blocked reads before sending',async()=>{const f=mutationFixture();f.setBlocked(true);assert.equal(f.build().isLocked,true);await assert.rejects(f.run(),/blocked/);assert.equal(f.writes(),0);});
test('guarded settings mutation rejects a late response after scope is invalidated',async()=>{const f=mutationFixture();let release;f.build(()=>new Promise(r=>release=r));const pending=f.run();f.setBlocked(true);release('saved');await assert.rejects(pending,/blocked/);assert.equal(f.writes(),1);});
test('guarded settings mutation preserves the successful response for a current scope',async()=>{const f=mutationFixture();f.build();assert.equal(await f.run(),'saved');assert.equal(f.writes(),1);});


test('clean settings follow a refreshed baseline with a fresh form key',()=>{
 const f=fixture();let before=f.render();const key=before.find(n=>n.type==='View'&&n.props.style?.gap===20).key;
 f.query.data={...f.query.data,company_name:'Latest',updated_at:'v2'};f.render();const after=f.render();
 assert.equal(after.find(n=>n.type==='IdentityForm').props.org.company_name,'Latest');
 assert.notEqual(after.find(n=>n.type==='View'&&n.props.style?.gap===20).key,key);
});


test('saving one settings form does not remount another unsaved form',()=>{
 const f=fixture();const before=f.render();const key=before.find(n=>n.type==='View'&&n.props.style?.gap===20).key;
 f.entries.other={dirty:true,busy:false};const saved={...f.query.data,updated_at:'v2'};before.find(n=>n.type==='SettingsReadProvider').props.value.acceptBaseline(saved);f.query.data=saved;
 assert.equal(f.render().find(n=>n.type==='View'&&n.props.style?.gap===20).key,key);
});

test('logo-only background refresh with a new timestamp preserves an unrelated dirty draft',()=>{
 const f=fixture();const first=f.render();const key=first.find(n=>n.type==='View'&&n.props.style?.gap===20).key;
 f.entries.draft={dirty:true,busy:false};f.query.data={...f.query.data,logo_url:'new-logo',updated_at:'v2'};f.render();const next=f.render();
 assert.equal(next.find(n=>n.type==='SettingsReadProvider').props.value.blocked,false);
 assert.equal(next.find(n=>n.type==='View'&&n.props.style?.gap===20).key,key);
 assert.equal(next.find(n=>n.type==='IdentityForm').props.org.logo_url,'new-logo');
});
