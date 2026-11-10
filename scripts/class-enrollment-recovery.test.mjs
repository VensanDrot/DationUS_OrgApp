import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props,key)=>({type,props,key});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(typeof x.props.children==='function'?x.props.children(()=>{}):x.props.children)]:[];
const session={id:'s',service_name_snapshot:'Class',starts_at:'2026-12-01T14:00:00Z',ends_at:'2026-12-01T15:00:00Z',branch:{timezone:'UTC',name:'Branch'},workers:[],bookings:[],events:[],capacity:10,minimum_attendees:2,booking_cutoff_minutes:0,booked_spots:0,held_spots:0,status:'SCHEDULED'};
const enrollment={id:'e',service:{name:'Program'},customer:{first_name:'Customer'},branch:{name:'Branch',timezone:'UTC'},currency:'USD',status:'ACTIVE',billing_mode:'MEMBERSHIP',paid_cents:1000,refunded_cents:0,balance_cents:2000,credits_granted:10,credits_used:3,refunded_visits:2,transactions:[],course_refunds_due:[]};
function fixture(file, extra='') {
 let index=0;const states=[],org={id:'org'},query={data:null},queries=[];
 const action={allowed:true,busy:false,uncertain:false,org,clearError(){},run(){throw Error('Unexpected write');}};
 const op={ready:true,busy:false,pending:null,submit(){throw Error('Unexpected payment');},retry(){throw Error('Unexpected payment');}};
 const modules={react:{useEffect(){},useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable'},
 i18n:{useT:()=> (s,vars)=>s.replace(/{{(\w+)}}/g,(_,k)=>vars?.[k]??'')},preferences:{usePreferences:f=>f({locale:'en'})},theme:{fonts:{bold:'bold'},useTheme:()=>({colors:{}})},
 organizations:{useOrganization:f=>f({organization:org}),permits:()=>true},session:{useSession:f=>f({user:{id:'u'}}),errorText:e=>e.message,api:{get:async()=>({data:{items:[]}})}},
 useWorkspaceAction:{useWorkspaceAction:()=>action},useDurablePayment:{useDurablePayment:()=>op},useUnsavedChanges:{useUnsavedChanges(){}},
 money:{parseUsd:v=>Number.isFinite(Number(v))?Math.round(Number(v)*100):null},validationError:{LocalValidationError:Error},
 enrollmentPresentation:{enrollmentSessionLabel:()=> 'Session'},
 '@tanstack/react-query':{useQuery:opts=>{queries.push(opts);return query;}}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>modules[k]??modules[k.split('/').at(-1)]??new Proxy({},{get:(_,k)=>k})});
 return {exports,query,queries,render:(C,props)=>{index=0;return nodes(C(props));}};
}
test('class and enrollment cached errors keep child identity, lock edits, and unlock after retry',()=>{
 for(const [path,name,data,child] of [['class','ClassDetail',session,'ClassActions'],['enrollment','Content',enrollment,'EnrollmentActions']]) {
  const f=fixture(`src/app/${path}/[id].tsx`,`\nexport {${name}};`);f.query.data=data;
  const render=()=>f.render(f.exports[name],{id:data.id});
  const before=render().find(n=>n.type===child);f.query.error=Error('Offline');
  const failed=render();assert.ok(failed.some(n=>n.type==='ErrorState'));const editor=failed.find(n=>n.type===child);
  assert.equal(editor.type,before.type);assert.equal(editor.key,before.key);assert.equal(editor.props.disabled,true);
  f.query.error=null;f.query.data={...data};assert.equal(render().find(n=>n.type===child).props.disabled,false);
 }
});
test('empty enrollment result is null, allowing the actual no-results state',async()=>{
 const f=fixture('src/app/enrollment/[id].tsx','\nexport {Content};');f.render(f.exports.Content,{id:'missing'});
 assert.equal(await f.queries[0].queryFn({signal:undefined}),null);
 assert.ok(f.render(f.exports.Content,{id:'missing'}).some(n=>n.type==='EmptyState'));
});
test('class capacity draft survives failure and equal-value recovery without a write',async()=>{
 const f=fixture('src/components/ClassManagement.tsx','\nexport {ClassCapacity};');
 const render=disabled=>f.render(f.exports.ClassCapacity,{session:{...session},disabled});
 let n=render(false);n.find(n=>n.props.label==='Capacity').props.onChangeText('15');
 n=render(true);assert.equal(n.find(n=>n.props.label==='Capacity').props.value,'15');assert.equal(n.find(n=>n.props.label==='Capacity').props.editable,false);
 await n.find(n=>n.props.label==='Save session rules').props.onPress();
 n=render(false);assert.equal(n.find(n=>n.props.label==='Capacity').props.value,'15');assert.equal(n.find(n=>n.props.label==='Save session rules').props.disabled,false);
 const parent=fixture('src/components/ClassManagement.tsx');
 const key=disabled=>parent.render(parent.exports.ClassActions,{session:{...session},inlineSettings:true,disabled}).find(n=>n.type?.name==='ClassCapacity').key;
 assert.equal(key(false),key(true));assert.equal(key(true),key(false));
});
test('open enrollment payment preserves amount and reason, locks writes, and keeps Cancel available',()=>{
 const f=fixture('src/components/EnrollmentActions.tsx');const render=disabled=>f.render(f.exports.EnrollmentActions,{enrollment:{...enrollment},disabled});
 let n=render(false);n.find(n=>n.props.label==='Record payment').props.onPress();n=render(false);
 n.find(n=>n.type==='Field'&&n.props.label==='Amount (USD)').props.onChangeText('12.34');
 n.find(n=>n.type==='Field'&&n.props.label==='Note').props.onChangeText('Retain this draft');
 n=render(true);assert.equal(n.find(n=>n.props.label==='Amount (USD)').props.value,'12.34');
 assert.ok(n.filter(n=>n.type==='Field').every(n=>n.props.editable===false));assert.ok(n.filter(n=>['OptionPicker','CheckField'].includes(n.type)).every(n=>n.props.disabled));
 assert.equal(n.find(n=>n.props.label==='Cancel').props.disabled,false);
 const submit=n.filter(n=>n.type==='Button'&&n.props.onPress).at(-1);assert.equal(submit.props.disabled,true);submit.props.onPress();
 n=render(false);assert.equal(n.find(n=>n.props.label==='Amount (USD)').props.value,'12.34');assert.equal(n.find(n=>n.type==='Field'&&n.props.label==='Note').props.value,'Retain this draft');
});
test('enrollment summary distinguishes allowance, cancellation and refund review',()=>{
 const f=fixture('src/app/enrollment/[id].tsx','\nexport {Content};');
 const text=data=>{f.query.data={...enrollment,...data};return f.render(f.exports.Content,{id:'e'}).map(n=>n.props.children).filter(v=>typeof v==='string');};
 assert.ok(text({}).includes('Visits left: 5'));
 assert.ok(text({credits_granted:null}).includes('Unlimited visits'));
 assert.ok(text({billing_mode:'COURSE'}).includes('Fixed course'));
 assert.ok(text({cancel_at_cycle_end:true}).includes('Cancels at cycle end'));
 const alerts=text({course_refund_review_required:true,course_refunds_due:[{session_id:'s'}]});
 assert.ok(alerts.includes('The business needs to review the adjustment for a cancelled course session.'));
 assert.ok(alerts.includes('Cancelled course sessions awaiting refund: 1'));
});

test('enrollment detail and compact ledger distinguish refund outcomes and Stripe checkout origin',()=>{
 const detail=fixture('src/app/enrollment/[id].tsx','\nexport {Content};');
 const compact=fixture('src/components/EnrollmentActions.tsx');
 const flatten=value=>Array.isArray(value)?value.map(flatten).join(''):typeof value==='string'?value:'';
 const labels=(f,component,props)=>f.render(component,props).map(n=>flatten(n.props.children));
 for(const [status,label] of [['SUCCEEDED','Refund completed'],['PENDING','Refund pending'],['FAILED','Refund failed']]) {
  const data={...enrollment,transactions:[{id:'refund',type:'REFUND',settlement_status:status,method:'CASH',amount_cents:500,currency:'USD',created_at:'2026-11-01T12:00:00Z'}]};
  detail.query.data=data;
  assert.ok(labels(detail,detail.exports.Content,{id:'e'}).includes(label));
  assert.ok(labels(compact,compact.exports.EnrollmentActions,{enrollment:data,compact:true}).some(s=>s.includes(label)));
 }
 for(const [channel,provider,expected] of [['ONLINE_CHECKOUT','STRIPE','Stripe'],['MANUAL','STRIPE','CARD'],['TERMINAL','STRIPE','CARD'],['ONLINE_CHECKOUT',null,'CARD']]) {
  const data={...enrollment,transactions:[{id:'payment',type:'PAYMENT',settlement_status:'SUCCEEDED',method:'CARD',channel,provider,amount_cents:500,currency:'USD',created_at:'2026-11-01T12:00:00Z'}]};
  detail.query.data=data;
  for(const values of [labels(detail,detail.exports.Content,{id:'e'}),labels(compact,compact.exports.EnrollmentActions,{enrollment:data,compact:true})]) {
   assert.ok(values.some(s=>s.startsWith(expected+' · ')));
   assert.equal(values.some(s=>s.includes('Refund completed')),false);
  }
 }
});

test('open class lifecycle read failures expose parent Retry inside the retained form summary',()=>{
 const f=fixture('src/components/ClassManagement.tsx');let retries=0;const props={session,disabled:false,onRetry:()=>retries++};let tree=f.render(f.exports.ClassActions,props);tree.find(n=>n.props.label==='Reschedule').props.onPress();props.disabled=true;tree=f.render(f.exports.ClassActions,props);const form=tree.find(n=>n.type==='FormSheet');assert.equal(form.props.disabled,true);const retry=nodes(form.props.summary).find(n=>n.props.label==='Retry');assert.ok(retry);retry.props.onPress();assert.equal(retries,1);props.disabled=false;assert.equal(nodes(f.render(f.exports.ClassActions,props).find(n=>n.type==='FormSheet').props.summary).some(n=>n.props.label==='Retry'),false);
});
test('reservation read failure retains customer while in-sheet Retry restores the parent',()=>{
 const f=fixture('src/components/ClassManagement.tsx','\nexport {ReserveAttendee};');let retries=0;const props={session,onClose(){},disabled:false,onRetry:()=>retries++};let tree=f.render(f.exports.ReserveAttendee,props);tree.find(n=>n.type?.name==='CustomerChoice').props.onChange({id:'customer',label:'QA Customer'});props.disabled=true;tree=f.render(f.exports.ReserveAttendee,props);const customer=tree.find(n=>n.type?.name==='CustomerChoice');assert.equal(customer.props.value.id,'customer');assert.equal(customer.props.disabled,true);tree.find(n=>n.props.label==='Retry').props.onPress();assert.equal(retries,1);
});

test('cached enrollment directory read errors lock compact actions and retain open review with parent Retry',()=>{
 const f=fixture('src/components/EnrollmentDirectoryRow.tsx');let retries=0;const props={enrollment:{...enrollment,course_cancellation_adjustments:[{session_id:'s',requires_review:true}]},first:true,disabled:false,onRetry:()=>retries++};let tree=f.render(f.exports.EnrollmentDirectoryRow,props);tree.find(n=>String(n.props.label).startsWith('Review cancelled session')).props.onPress();props.disabled=true;tree=f.render(f.exports.EnrollmentDirectoryRow,props);const actions=tree.find(n=>n.type==='EnrollmentActions'),review=tree.find(n=>n.type==='EnrollmentReview');assert.equal(actions.props.disabled,true);assert.equal(review.props.disabled,true);assert.equal(review.props.sessionId,'s');review.props.onRetry();assert.equal(retries,1);props.disabled=false;tree=f.render(f.exports.EnrollmentDirectoryRow,props);assert.equal(tree.find(n=>n.type==='EnrollmentReview').props.disabled,false);
});
