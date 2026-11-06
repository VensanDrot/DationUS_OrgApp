import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;}
function fixture(){
 let states=[],index=0;const permissions=new Set(['UPDATE_BOOKING','CREATE_BOOKING','CANCEL_BOOKING']);
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 '../design/theme':{useTheme:()=>({colors:{danger:'danger',text:'text'}})},'../lib/i18n':{useT:()=>s=>s},
 '../lib/organizations':{useOrganization:fn=>fn({organization:{id:'org'}}),permits:(_,p)=>p.every(v=>permissions.has(v))},
 '../lib/preferences':{usePreferences:fn=>fn({locale:'en'})}};
 return {deps,permissions,render:(fn,props)=>{index=0;return nodes(fn(props));}};
}
const session={id:'session',starts_at:'2026-10-14T17:00:00Z',ends_at:'2026-10-14T18:00:00Z',branch:{timezone:'America/New_York'},workers:[],worker_name_snapshot:'Teacher',booked_spots:0,held_spots:0,capacity:10,minimum_attendees:3,booking_cutoff_minutes:60,status:'SCHEDULED',events:[],series:{billing_mode:'MEMBERSHIP'}};
test('class reserve action requires billing access for covered enrollments and hides after cancellation',()=>{
 const f=fixture(),{ClassActions}=load('src/components/ClassManagement.tsx',f.deps);
 const render=s=>f.render(ClassActions,{session:s,inlineSettings:true});
 assert.equal(render(session).some(x=>x.props.label==='Reserve attendee'),false);
 f.permissions.add('VIEW_BILLING');assert.ok(render(session).some(x=>x.props.label==='Reserve attendee'));
 f.permissions.delete('VIEW_BILLING');assert.ok(render({...session,series:null}).some(x=>x.props.label==='Reserve attendee'));
 assert.equal(render({...session,status:'CANCELLED'}).some(x=>x.props.label==='Reserve attendee'),false);
});
test('class lifecycle menu opens confirmation only after its sheet dismisses',()=>{
 const f=fixture(),{ClassActions}=load('src/components/ClassManagement.tsx',f.deps),props={session,inlineSettings:true};
 let n=f.render(ClassActions,props);n.find(x=>x.props.accessibilityLabel==='Class actions').props.onPress();
 n=f.render(ClassActions,props);const menu=n.find(x=>x.type==='Sheet'&&x.props.title==='Class actions');
 let after;const menuNodes=nodes(menu.props.children(callback=>after=callback));
 menuNodes.find(x=>x.props.label==='Cancel this class').props.onPress();
 assert.equal(f.render(ClassActions,props).some(x=>x.type==='FormSheet'),false);
 after();n=f.render(ClassActions,props);const form=n.find(x=>x.type==='FormSheet'&&x.props.title==='Cancel this class');assert.ok(form);
 assert.equal(form.props.cancelLabel,'Keep current class');
 assert.equal(form.props.submitLabel,'Cancel class and notify');
 f.permissions.add('MANAGE_BILLING');
 const cancelled=s=>f.render(ClassActions,{session:s,inlineSettings:true}).find(x=>x.type==='FormSheet');
 assert.equal(cancelled(session).props.fields.some(x=>x.key==='refund_stripe_payments'),false);
 const payment={provider:'STRIPE',channel:'TERMINAL',amount_cents:1000,refunded_by:[]};
 assert.ok(cancelled({...session,bookings:[{payments:[payment]}]}).props.fields.some(x=>x.key==='refund_stripe_payments'));
 for (const channel of ['TERMINAL','ONLINE_CHECKOUT']) {
  const field=cancelled({...session,bookings:[{payments:[{...payment,channel}]}]}).props.fields.find(x=>x.key==='refund_stripe_payments');
  assert.equal(field.initial,true,'Match website cancellation refund default');
  const keys=cancelled({...session,bookings:[{payments:[{...payment,channel}]}]}).props.fields.map(x=>x.key);
  assert.ok(keys.indexOf('refund_stripe_payments')<keys.indexOf('reason'),'Review refund choice before cancellation reason, matching website');
 }
 f.permissions.delete('MANAGE_BILLING');
 assert.equal(cancelled({...session,bookings:[{payments:[payment]}]}).props.fields.some(x=>x.key==='refund_stripe_payments'),false);
 f.permissions.add('MANAGE_BILLING');
 assert.equal(cancelled({...session,bookings:[{payments:[{...payment,channel:'MANUAL'}]}]}).props.fields.some(x=>x.key==='refund_stripe_payments'),false);
 assert.equal(cancelled({...session,bookings:[{payments:[{...payment,refunded_by:[{amount_cents:1000}]}]}]}).props.fields.some(x=>x.key==='refund_stripe_payments'),false);
});
test('recent class activity is initially collapsed and preserves actions, times and reasons',()=>{
 const f=fixture(),{ClassActivity}=load('src/components/ClassActivity.tsx',f.deps);
 assert.equal(f.render(ClassActivity,{events:[]}).length,0);
 const props={events:[{id:'e',action:'RESCHEDULED',created_at:'2026-10-12T12:00:00Z',changes:{reason:'Teacher unavailable'}}]};
 let n=f.render(ClassActivity,props);assert.equal(n.find(x=>x.type==='CollapsibleContent').props.open,false);
 n.find(x=>x.props.accessibilityRole==='button').props.onPress();n=f.render(ClassActivity,props);
 assert.equal(n.find(x=>x.type==='CollapsibleContent').props.open,true);
 assert.ok(n.some(x=>x.props.children==='rescheduled'));assert.ok(n.some(x=>x.props.children==='Teacher unavailable'));
});

test('class cancellation reports failed and queued refunds without presenting all refunds as successful',async()=>{
 const f=fixture();let refunds={completed:1,pending:2,failed:1};
 f.deps['../lib/session']={api:{post:async()=>({data:{refunds}})}};
 const {ClassActions}=load('src/components/ClassManagement.tsx',f.deps);
 const props={session,inlineSettings:true};
 let n=f.render(ClassActions,props);n.find(x=>x.props.accessibilityLabel==='Class actions').props.onPress();
 const menu=f.render(ClassActions,props).find(x=>x.type==='Sheet');
 nodes(menu.props.children(callback=>callback())).find(x=>x.props.label==='Cancel this class').props.onPress();
 const form=f.render(ClassActions,props).find(x=>x.type==='FormSheet');
 await form.props.write({reason:'QA cancellation',notify_attendees:false});
 let alert=f.render(ClassActions,props).find(x=>x.props.accessibilityRole==='alert');
 assert.equal(alert.props.style.color,'danger');assert.match(alert.props.children,/Class cancelled/);assert.match(alert.props.children,/Review manual payments separately/);
 refunds={completed:1,pending:0,failed:0};await form.props.write({reason:'QA cancellation',notify_attendees:false});
 alert=f.render(ClassActions,props).find(x=>x.props.accessibilityRole==='alert');assert.equal(alert.props.style.color,'text');
});
