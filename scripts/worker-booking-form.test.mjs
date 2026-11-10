import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
async function fixture(){
 let index=0,effectRan=false;const states=[],dates=[],refs=[];let refIndex=0,guard;
 const org={id:'org',worker_id:'worker',company_name:'Company',permissions:['CREATE_OWN_BOOKING'],branches:[{id:'east',name:'Eastern',timezone:'Pacific/Kiritimati',is_primary:true},{id:'west',name:'Western',timezone:'Pacific/Honolulu'}]};
 const user={user:{id:'user'}},access={mode:'worker',workerOrganization:org};
 const useSession=Object.assign(f=>f(user),{getState:()=>user,subscribe:()=>()=>{}}),useOrganization=Object.assign(f=>f(access),{getState:()=>access,subscribe:()=>()=>{}});
 const q={data:{timezone:'Pacific/Kiritimati',slots:[{starts_at:'2026-11-09T12:00:00Z',price_cents:5000,currency:'USD'}],workers:[{status:'AVAILABLE'}]},refetch(){q.retries=(q.retries??0)+1;}};
 const deps={react:{useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useRef:v=>refs[refIndex++]??(refs[refIndex-1]={current:v}),useEffect:fn=>{if(!effectRan){effectRan=true;fn();}}},'react/jsx-runtime':{jsx,jsxs:jsx},'expo-secure-store':{getItemAsync:async()=>null},
 '../../design/theme':{useTheme:()=>({colors:{}})},'../../lib/preferences':{usePreferences:f=>f({locale:'en'})},'../../lib/session':{useSession,errorText:e=>e.message},'../../lib/organizations':{useOrganization},'../../lib/i18n':{useT:()=>s=>s},'../../hooks/useUnsavedChanges':{useUnsavedChanges:fingerprint=>{guard=fingerprint;}},
 '../../lib/workerBookingDraft':{bookingDate:zone=>{dates.push(zone);return zone==='Pacific/Kiritimati'?'2026-11-09':'2026-11-08';},restoreOwnBooking:()=>null,canCheckOutsideHours:()=>false},
 '@tanstack/react-query':{useQuery:()=>q,useQueryClient:()=>({})}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/my-bookings/new.tsx','utf8')+'\nexport {Form};',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,k)=>k})});
 const render=()=>{index=0;refIndex=0;return nodes(exports.Form({org}));};render();await Promise.resolve();return{render,q,dates,get guard(){return guard;}};
}
test('Phone date uses selected branch today and changing branch resets selected time and date',async()=>{
 const f=await fixture();let n=f.render();n.find(n=>n.type==='Tabs'&&n.props.value==='WALK_IN').props.onChange('PHONE');
 n=f.render();let date=n.find(n=>n.type==='DateField');assert.equal(date.props.value,'2026-11-09');assert.equal(date.props.minimumDate.getDate(),9);
 n.find(n=>n.type==='Choice'&&n.props.label==='Branch').props.onChange({id:'west'});
 n=f.render();date=n.find(n=>n.type==='DateField');assert.equal(date.props.value,'2026-11-08');assert.equal(date.props.minimumDate.getDate(),8);assert.equal(f.dates.at(-1),'Pacific/Honolulu');
});
test('new customer required indicator matches name/contact gate, and availability retry preserves draft',async()=>{
 const f=await fixture();let n=f.render();n.find(n=>n.type==='Tabs'&&n.props.value==='existing').props.onChange('new');
 n=f.render();assert.equal(n.find(n=>n.props.label==='First name').props.required,true);
 assert.equal(n.find(n=>n.props.label==='Email').props.keyboardType,'email-address');assert.equal(n.find(n=>n.props.label==='Phone').props.keyboardType,'phone-pad');
 assert.equal(n.find(n=>n.props.label==='Create booking').props.disabled,true);
 n.find(n=>n.props.label==='First name').props.onChangeText('Visitor');n=f.render();assert.equal(n.find(n=>n.props.label==='Create booking').props.disabled,true);
 n.find(n=>n.props.label==='Phone').props.onChangeText('+15555550100');n.find(n=>n.props.label==='Service').props.onChange({id:'service',label:'Haircut'});
 n=f.render();assert.equal(n.find(n=>n.props.label==='Create booking').props.disabled,false);
 f.q.isError=true;f.q.error=Error('Offline');n=f.render();assert.equal(n.find(n=>n.props.label==='Create booking').props.disabled,true);
 n.find(n=>n.props.label==='Try again').props.onPress();assert.equal(f.q.retries,1);
 f.q.isError=false;f.q.error=null;n=f.render();assert.equal(n.find(n=>n.props.label==='First name').props.value,'Visitor');assert.equal(n.find(n=>n.props.label==='Phone').props.value,'+15555550100');assert.equal(n.find(n=>n.props.label==='Create booking').props.disabled,false);
});

test('channel-only booking draft requires leave consent and resets when restored',async()=>{
 const f=await fixture();let n=f.render();assert.equal(f.guard,null);
 n.find(n=>n.type==='Tabs'&&n.props.value==='WALK_IN').props.onChange('PHONE');n=f.render();assert.notEqual(f.guard,null);
 n.find(n=>n.type==='Tabs'&&n.props.value==='PHONE').props.onChange('WALK_IN');f.render();assert.equal(f.guard,null);
});
