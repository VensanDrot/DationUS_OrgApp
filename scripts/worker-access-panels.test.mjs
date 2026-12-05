import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {inviteDelivery} from '../src/lib/team/inviteDelivery.ts';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;}
function fixture(component='WorkerPermissions'){
 let index=0,ri=0;const states=[],refs=[],writes=[],denied=new Set();
 const org={id:'org',branch_scope:null},session={user:{id:'actor'}},workspace={organization:org,mode:'management'};
 const worker={id:'worker',permissions:['CREATE_OWN_BOOKING'],invite_status:'PENDING',user:{id:'person',first_name:'Sam',last_name:'Person'},branches:[],latest_invite:{id:'invite',last_sent_at:'2026-10-09'}};
 let latest=worker,hold,fail=false,postError;const notices=[];
 const react={useState:init=>{const i=index++;if(!(i in states))states[i]=typeof init==='function'?init():init;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useRef:init=>refs[ri++]??={current:init}};
 const useOrganization=Object.assign(fn=>fn(workspace),{getState:()=>workspace}),useSession=Object.assign(fn=>fn(session),{getState:()=>session});
 const api={get:async()=>{if(hold)await hold;return {data:latest};},put:async(...args)=>{writes.push(args);if(fail)throw Error('Lost response');return {};},post:async(...args)=>{writes.push(args);if(postError)throw postError;if(fail)throw Error('Lost response');return {};}};
 class LocalValidationError extends Error{}
 const shared={react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View'},'../lib/session':{api,useSession,errorText:e=>e.message},'../lib/organizations':{useOrganization,permits:(_o,ps)=>ps.every(p=>!denied.has(p))},'../lib/validationError':{LocalValidationError},'./useUnsavedChanges':{useUnsavedChanges(){}},'@tanstack/react-query':{useQueryClient:()=>({invalidateQueries:async()=>{},refetchQueries:async()=>{}})}};
 const hooks=load('src/hooks/useWorkspaceAction.ts',shared);
 const deps={...shared,'../../lib/team/inviteDelivery':{inviteDelivery},'../../hooks/useWorkspaceAction':hooks,'../../hooks/useUnsavedChanges':{useUnsavedChanges(){}},'../../lib/session':shared['../lib/session'],'../../lib/organizations':shared['../lib/organizations'],'../../lib/validationError':{LocalValidationError},'../../lib/unsavedChanges':{requestLeave:fn=>fn()},'../../lib/team/refreshAccess':{refreshTeamAccess:async()=>{}},'../../design/theme':{useTheme:()=>({colors:{}})},'../../lib/i18n':{useT:()=>s=>s},'../../lib/team/shortcuts':{teamShortcutAllowed:(_o,_a,_k,p)=>p.invite_status!=='ACCEPTED'&&!denied.has('INVITE_WORKER')}};
 const module=load(`src/components/team/${component}.tsx`,deps);
 const render=()=>{index=ri=0;return nodes(module[component]({worker,onNotice:message=>notices.push(message)}));};
 const find=(n,type,label)=>n.find(x=>x.type===type&&x.props.label===label);
 const prepare=()=>{let n=render();find(n,'ToggleField','Start appointments').props.onChange(true);n=render();find(n,'Button','Save access').props.onPress();return find(render(),'Button','Confirm and save');};
 return {worker,session,workspace,writes,denied,notices,setPostError:error=>{postError=error;},render,find,prepare,latest:p=>{latest=p;},hold:p=>{hold=p;},fail:()=>{fail=true;}};
}
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve();};
test('worker access uses grouped switches, discards locally and preserves existing booking access',()=>{
 const f=fixture();f.denied.add('CREATE_BOOKING');let n=f.render();assert.equal(n.filter(x=>x.type==='ToggleField').length,8);assert.equal(f.find(n,'ToggleField','Create own bookings').props.disabled,false);
 f.find(n,'ToggleField','Start appointments').props.onChange(true);n=f.render();assert.equal(f.find(n,'Button','Save access').props.disabled,false);f.find(n,'Button','Discard changes').props.onPress();n=f.render();assert.equal(f.find(n,'ToggleField','Start appointments').props.value,false);assert.equal(f.find(n,'Button','Save access').props.disabled,true);assert.equal(f.writes.length,0);
});
test('worker permission save is single-flight and sends only the reviewed selection',async()=>{
 const f=fixture(),button=f.prepare();button.props.onPress();button.props.onPress();await flush();assert.equal(f.writes.length,1);assert.equal(f.writes[0][0],'/orgs/org/workers/worker/permissions');assert.deepEqual(Array.from(f.writes[0][1].permissions),['CREATE_OWN_BOOKING','START_OWN_APPOINTMENT']);
});
test('worker access rechecks identity, workspace and grant permission after preflight',async()=>{
 for(const change of ['actor','workspace','permission']){const f=fixture();let release;f.hold(new Promise(r=>release=r));const b=f.prepare();b.props.onPress();if(change==='actor')f.session.user={id:'other'};else if(change==='workspace')f.workspace.organization={id:'other'};else f.denied.add('UPDATE_WORKER');release();await flush();assert.equal(f.writes.length,0,change);}
});
test('changed server permissions cannot be silently overwritten and a lost response cannot be replayed',async()=>{
 const f=fixture();f.latest({...f.worker,permissions:[]});f.prepare().props.onPress();await flush();assert.equal(f.writes.length,0);
 const g=fixture();g.fail();g.prepare().props.onPress();await flush();const confirm=g.find(g.render(),'Button','Confirm and save');assert.equal(confirm.props.disabled,true);confirm.props.onPress();await flush();assert.equal(g.writes.length,1);
});
test('invitation resend keeps a confirmation and refuses accepted or superseded invitations',async()=>{
 for(const changed of ['accepted','replaced']){const f=fixture('WorkerInvitationBanner');f.find(f.render(),'Button','Resend').props.onPress();f.latest({...f.worker,...(changed==='accepted'?{invite_status:'ACCEPTED'}:{latest_invite:{id:'new',last_sent_at:'later'}})});f.find(f.render(),'Button','Confirm').props.onPress();await flush();assert.equal(f.writes.length,0);}
});
test('invitation resend cannot double-send or retry an uncertain response',async()=>{
 const f=fixture('WorkerInvitationBanner');f.fail();f.find(f.render(),'Button','Resend').props.onPress();const b=f.find(f.render(),'Button','Confirm');b.props.onPress();b.props.onPress();await flush();assert.equal(f.writes.length,1);const retry=f.find(f.render(),'Button','Confirm');assert.equal(retry.props.disabled,true);retry.props.onPress();await flush();assert.equal(f.writes.length,1);
});

test('worker resend closes the sheet after a committed resend with unconfirmed email', async () => {
 const f=fixture('WorkerInvitationBanner');
 f.setPostError({isAxiosError:true,response:{status:503,data:{code:'INVITE_EMAIL_UNCONFIRMED'}}});
 f.find(f.render(),'Button','Resend').props.onPress();
 f.find(f.render(),'Button','Confirm').props.onPress();
 await flush();
 assert.equal(f.writes.length,1);
 assert.match(f.notices.at(-1),/invitation was saved/);
 assert.equal(f.find(f.render(),'Button','Confirm'),undefined);
});
