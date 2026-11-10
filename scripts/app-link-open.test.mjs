import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
function load(file,deps={}) {const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,URL,URLSearchParams,AbortController,require:k=>{if(!(k in deps))throw Error(k);return deps[k]}});return exports;}
const links=load('src/lib/appLink.ts');
const organizations=load('src/lib/organizations.ts',{zustand:{create:()=>()=>{}}});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n&&typeof n==='object'?[n,...nodes(n.props?.children)]:[];
function fixture(){
 let user={id:'actor'},path='/bookings',cursor=0,leave;
 const state=[],pending=[],effects=[],routes=[],selected=[];
 const org={id:'org',company_name:'Luxe',effective_permissions:['VIEW_BOOKINGS'],role:{name:'MANAGER'}};
 const access={orgs:[org],worker_orgs:[]};
 const session=selector=>selector({user});session.getState=()=>({user});
 const t=s=>s;
 const component=load('src/app/open.tsx',{
 react:{useState:init=>{const i=cursor++;if(!(i in state))state[i]=init;return [state[i],v=>state[i]=typeof v==='function'?v(state[i]):v]},useRef:init=>{const i=cursor++;return state[i]??(state[i]={current:init})},useEffect:(fn,deps)=>{const i=cursor++;if(!state[i]||deps.some((d,n)=>d!==state[i][n])){state[i]=deps;effects.push(fn)}}},
 'react/jsx-runtime':{jsx,jsxs:jsx},'expo-router':{Redirect:'Redirect',router:{replace:r=>routes.push(r)},useLocalSearchParams:()=>({path})},
 '../components/ui':Object.fromEntries(['Screen','Title','Muted','Button'].map(s=>[s,s])),
 '../lib/session':{useSession:session,api:{get:()=>new Promise((resolve,reject)=>pending.push({resolve,reject}))},errorText:(_,fallback)=>fallback},
 '../lib/organizations':{...organizations,useOrganization:{getState:()=>({setAccess:(...a)=>selected.push(a),select:o=>selected.push(o),selectWorker:o=>selected.push(o)})}},
 '../lib/appLink':links,'../lib/unsavedChanges':{requestLeave:fn=>leave=fn},'../lib/i18n':{useT:()=>t},
 }).default;
 const render=()=>{cursor=0;const tree=component();while(effects.length)effects.shift()();return tree};
 return {render,pending,routes,selected,access,org,setUser:v=>user=v,setPath:v=>path=v,leave:()=>leave(),button:()=>nodes(render()).find(n=>n.type==='Button'&&n.props.label==='Luxe')};
}
const flush=async()=>{for(let i=0;i<6;i++)await Promise.resolve()};
async function ready(){const f=fixture();f.render();f.pending.shift().resolve({data:f.access});await flush();return f;}
test('app links refresh access after the leave prompt and reject revoked permission',async()=>{const f=await ready();f.button().props.onPress();assert.equal(f.pending.length,0);f.leave();f.pending.shift().resolve({data:{...f.access,orgs:[{...f.org,effective_permissions:[]}]}});await flush();assert.equal(f.routes.length,0);assert.equal(f.selected.length,0)});
test('app links ignore account and target changes during access refresh',async()=>{for(const change of [f=>f.setUser({id:'other'}),f=>f.setPath('/customers')]){const f=await ready();f.button().props.onPress();f.leave();const request=f.pending.shift();change(f);f.render();request.resolve({data:f.access});await flush();assert.equal(f.routes.length,0);assert.equal(f.selected.length,0)}});
test('app links prevent duplicate workspace selection and use fresh access',async()=>{const f=await ready();f.button().props.onPress();f.leave();f.leave();assert.equal(f.pending.length,1);const fresh={...f.org,company_name:'Updated'};f.pending.shift().resolve({data:{...f.access,orgs:[fresh]}});await flush();assert.equal(f.routes[0],'/bookings');assert.equal(f.selected[1],fresh)});

test('a sole eligible workspace opens automatically through the existing leave and access guards',async()=>{
 const f=await ready();f.render();assert.equal(f.pending.length,0);
 f.leave();assert.equal(f.pending.length,1);
 f.pending.shift().resolve({data:f.access});await flush();
 assert.equal(f.routes[0],'/bookings');
});

 test('revoked workspace access shows one explanation with Retry',async()=>{
 const f=await ready();f.button().props.onPress();f.leave();
 f.pending.shift().resolve({data:{orgs:[],worker_orgs:[]}});await flush();
 const rendered=nodes(f.render());
 assert.equal(rendered.filter(n=>n.type==='Muted'&&n.props.children==='Your role does not have access to this page.').length,1);
 assert.ok(rendered.some(n=>n.type==='Button'&&n.props.label==='Retry'));
 assert.equal(f.selected.length,0);
 });
