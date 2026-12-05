import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props) => ({type, props});
const t = (key, values={}) => key.replace(/{{(.*?)}}/g, (_, k) => values[k] ?? '');
const colors = new Proxy({}, {get: (_, key) => String(key)});
function load(file, deps={}) {
 const exports = {};
 vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports, require: key => deps[key] ?? (key === 'react/jsx-runtime' ? {jsx,jsxs:jsx} : key === 'lucide-react-native' ? new Proxy({}, {get:(_,k)=>k}) : key.endsWith('/theme') ? {fonts:{regular:'regular',medium:'medium',bold:'bold',semibold:'semibold'},useTheme:()=>({colors})} : key.endsWith('/i18n') ? {useT:()=>t} : key === './ui' ? {Label:'Label',Muted:'Muted',Card:'Card'} : undefined)});
 return exports;
}
const nodes = tree => !tree || typeof tree !== 'object' ? [] : [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
const rn = {Platform:{OS:'ios'},View:'View',Pressable:'Pressable',Image:'Image',TextInput:'TextInput', useWindowDimensions:()=>({width:390,fontScale:1})};
test('customer remove is independently reachable and never opens the customer',()=>{
 let opens=0,removes=0;
 const {CustomerDirectoryRow} = load('src/components/CustomerDirectoryRow.tsx',{'react-native':rn});
 const tree = CustomerDirectoryRow({customer:{id:'c',first_name:'Test',last_name:'Guest',is_active:true,is_linked:true,shares_account_contacts:true},onOpen:()=>opens++,onRemove:()=>removes++});
 const buttons=nodes(tree).filter(n=>n.type==='Pressable');
 assert.equal(buttons.length,2);
 assert.equal(nodes(buttons[0]).filter(n=>n.type==='Pressable').length,1);
 buttons[1].props.onPress();assert.equal(removes,1);assert.equal(opens,0);
 buttons[0].props.onPress();assert.equal(opens,1);
});
test('service lifecycle actions are separate from navigation and omitted without permission',()=>{
 let opens=0,toggles=0,deletes=0;
 const {ServiceDirectoryCard}=load('src/components/ServiceDirectoryCard.tsx',{'react-native':rn});
 const props={service:{id:'s',name:'Haircut',is_active:true,duration_minutes:90,branches_count:1,workers_count:2},price:'$80',onOpen:()=>opens++};
 let tree=ServiceDirectoryCard({...props,onToggle:()=>toggles++,onDelete:()=>deletes++});
 const button=label=>nodes(tree).find(n=>n.props?.accessibilityLabel===label);
 button('Deactivate service').props.onPress();button('Delete service').props.onPress();
 assert.equal(opens,0);assert.equal(toggles,1);assert.equal(deletes,1);
 button('Manage Haircut').props.onPress();assert.equal(opens,1);
 assert.ok(nodes(tree).some(n=>n.props?.children==='1 hr 30 min'));
 tree=ServiceDirectoryCard(props);assert.equal(button('Delete service'),undefined);assert.equal(button('Deactivate service'),undefined);
});
const paging=load('src/lib/pagination.ts');
test('page jump rejects blank, fractional and out-of-range values and bounds large page windows',()=>{
 for(const value of ['', '0','-1','1.5','1e2','101','Infinity']) assert.equal(paging.pageFromInput(value,3,100),3);
 assert.equal(paging.pageFromInput('100',3,100),100);
 assert.deepEqual([...paging.paginationWindow(50,100)],[1,'…',49,50,51,'…',100]);
 assert.deepEqual([...paging.paginationWindow(1,1)],[1]);
});
const {teamShortcutAllowed}=load('src/lib/team/shortcuts.ts',{'../organizations':{permits:(org,permissions)=>permissions.every(p=>org.effective_permissions.includes(p))}});
test('team card shortcuts preserve self-access, branch, status and permission restrictions',()=>{
 const org={id:'o',branch_scope:null,effective_permissions:['DELETE_WORKER','UPDATE_WORKER','INVITE_WORKER']};
 const person={user:{id:'someone'},invite_status:'ACCEPTED',branches:[{id:'b'}]};
 assert.equal(teamShortcutAllowed(org,'me','staff',person,'toggle'),true);
 assert.equal(teamShortcutAllowed(org,'someone','staff',person,'remove'),false);
 assert.equal(teamShortcutAllowed({...org,branch_scope:['a']},'me','worker',person,'remove'),false);
 assert.equal(teamShortcutAllowed({...org,effective_permissions:[]},'me','worker',person,'toggle'),false);
 assert.equal(teamShortcutAllowed(org,'me','worker',person,'resend'),false);
 assert.equal(teamShortcutAllowed(org,'me','worker',{...person,invite_status:'PENDING',invite_requires_staff_grant:false},'resend'),true);
 assert.equal(teamShortcutAllowed(org,'me','worker',{...person,invite_status:'PENDING',invite_requires_staff_grant:true},'resend'),false);
 const pending={...person,invite_status:'PENDING'};
 assert.equal(teamShortcutAllowed({...org,effective_permissions:['INVITE_WORKER']},'me','staff',pending,'resend'),false);
 assert.equal(teamShortcutAllowed({...org,effective_permissions:['INVITE_WORKER','ASSIGN_ROLE']},'me','staff',pending,'resend'),true);
 assert.equal(teamShortcutAllowed(org,'me','worker',person,'save'),false);
});

test('booking rows distinguish fees, waived fees and enrollment-covered value',()=>{
 const {BookingListRow}=load('src/components/bookings/BookingListRow.tsx',{'react-native':rn,'../../lib/preferences':{usePreferences:fn=>fn({locale:'en-US'})},'../ui':{Label:'Label',Muted:'Muted'},'../StatusBadge':{StatusBadge:'StatusBadge'}});
 const booking={status:'CONFIRMED',customer_name_snapshot:'Guest',branch_name_snapshot:'Main',branch_timezone_snapshot:'America/New_York',starts_at:'2026-10-09T14:00:00Z',duration_minutes:60,service_name_snapshot:'Course',worker_name_snapshot:'Worker',currency:'USD',total_cents:10000,payment_status:'PAID',class_enrollment_id:'e',class_coverage_cents:8000,cancellation_fee_cents:2500,cancellation_fee_payment_status:'UNPAID',cancellation_fee_waived:false};
 const text=tree=>nodes(tree).flatMap(n=>[n.props?.children].flat(Infinity).filter(c=>typeof c==='string')).join(' ');
 let output=text(BookingListRow({booking,actions:null}));
 assert.match(output,/Covered by enrollment/);assert.match(output,/Additional charges/);assert.ok(output.includes("$20.00"));
 booking.status='CANCELLED';output=text(BookingListRow({booking,actions:null}));
 assert.ok(output.includes('$25.00'));assert.ok(output.includes('Cancellation fee'));assert.ok(!output.includes('Covered by enrollment'));
 booking.cancellation_fee_waived=true;output=text(BookingListRow({booking,actions:null}));assert.ok(output.includes('Fee waived'));
});

test('Stripe summary never reports reconciled before a successful check or after a check failure',()=>{
 let state={connected:true,scan_in_progress:false,needs_attention_count:0,events:[],disputes:[],payment_operations:[],cursor:{last_checked_at:null,last_error:null}};
 const {StripeReconciliation}=load('src/components/StripeReconciliation.tsx',{
  axios:{isAxiosError:e=>!!e?.isAxiosError},
  react:{useState:value=>[value,()=>{}]},'react-native':rn,'./SheetPresence':{SheetPresence:'SheetPresence'},
  '@tanstack/react-query':{useQuery:options=>options.queryKey.includes('stripe-refund-preview')?{}:{data:state}},
  '../lib/organizations':{useOrganization:fn=>fn({organization:{id:'o'}}),permits:()=>true},
  './ui':{Card:'Card',Label:'Label',Muted:'Muted',Button:'Button'},
 });
 const text=()=>nodes(StripeReconciliation()).flatMap(n=>[n.props?.children].flat(Infinity).filter(c=>typeof c==='string')).join(' ');
 assert.ok(text().includes('Stripe activity has not been checked yet'));
 state.cursor.last_checked_at='2026-10-09T12:00:00Z';assert.ok(text().includes('Stripe activity is reconciled'));
 state.cursor.last_error='failed';assert.ok(text().includes('Stripe check failed'));
 state.scan_in_progress=true;assert.ok(text().includes('Checking Stripe activity'));
 state.connected=false;assert.equal(StripeReconciliation(),null);
});

test('native typography gives large metrics enough height without overriding explicit line height',()=>{
 const {Label}=load('src/components/ui.tsx',{'react-native':{...rn,Text:'Text',StyleSheet:{flatten:style=>style??{},create:style=>style}}});
 const metric=Label({style:{fontSize:30},children:'0'});
 assert.ok(metric.props.style[0].lineHeight>=36);
 const small=Label({style:{fontSize:11},children:'Caption'});assert.equal(small.props.style[0].lineHeight,16);
 const explicit=Label({style:{fontSize:24,lineHeight:40},children:'Heading'});assert.equal(explicit.props.style[1].lineHeight,40);
});
test('system roles show only granted permissions while editable roles retain all dependency-aware controls',()=>{
 const calls=[];
 const {RolePermissions}=load('src/components/RoleControls.tsx',{
  'react-native':rn,react:{useState:v=>[v,()=>{}]},'./Field':{Field:'Field'},
  './WorkflowControls':{OptionPicker:'OptionPicker'},'./ToggleField':{ToggleField:'ToggleField'},'./CollapsibleContent':{CollapsibleContent:'CollapsibleContent'},'../lib/roleHistory':{},
  '../lib/permissionGraph':{
   setConnectedPermissionState:(...args)=>{calls.push(args);return ['VIEW_BOOKINGS','CREATE_BOOKING'];},
   setConnectedGroupState:()=>[],
  },
 });
 const catalog={permissions:['VIEW_BOOKINGS','CREATE_BOOKING'],dependencies:{CREATE_BOOKING:['VIEW_BOOKINGS']}};
 let value;
 let tree=RolePermissions({catalog,value:[],disabled:true,system:true,search:'',onChange:v=>value=v});
 assert.equal(nodes(tree).filter(n=>n.type==='ToggleField').length,0);
 assert.ok(nodes(tree).some(n=>n.props?.children==='This system role has no access in this area.'));
 tree=RolePermissions({catalog,value:['VIEW_BOOKINGS'],disabled:true,system:true,search:'',onChange:v=>value=v});
 assert.equal(nodes(tree).filter(n=>n.type==='ToggleField').length,0);
 assert.ok(nodes(tree).some(n=>n.props?.children==='View bookings'));
 assert.ok(!nodes(tree).some(n=>n.props?.label==='Create booking'));
 tree=RolePermissions({catalog,value:[],disabled:false,search:'',onChange:v=>value=v});
 nodes(tree).find(n=>n.type==='ToggleField'&&n.props.label==='Create booking').props.onChange(true);
 assert.equal(calls[0][1],'CREATE_BOOKING');
 assert.equal(calls[0][3],catalog.dependencies);
 assert.deepEqual([...value],['VIEW_BOOKINGS','CREATE_BOOKING']);
});

const settingsMoney = load('src/lib/money.ts');
const { policyFeeValue, policyFingerprint } = load('src/lib/settingsPolicy.ts',{'./money':settingsMoney});
test('organization policy dirty checks ignore API decimal formatting and empty tiers',()=>{
 assert.equal(policyFeeValue('0.00'),policyFeeValue('0'));
 assert.equal(policyFeeValue('25.50'),policyFeeValue('25.5'));
 assert.equal(policyFeeValue(''),policyFeeValue(null));
 assert.notEqual(policyFeeValue('0'),policyFeeValue(null));
 assert.notEqual(policyFeeValue('25.51'),policyFeeValue('25.5'));
 assert.notEqual(policyFeeValue('abc'),policyFeeValue(null));
 assert.notEqual(policyFeeValue('-1'),policyFeeValue(null));
 assert.notEqual(policyFeeValue('abc'),policyFeeValue('abcd'));
 assert.notEqual(policyFingerprint([], 'abc'),policyFingerprint([], null));
});

test('policy comparison is independent of object-key order and empty-array serialization',()=>{
 assert.equal(policyFingerprint([{label:'Standard',hours_before:1,refund_pct:100}],'0'),policyFingerprint([{refund_pct:100,hours_before:1,label:'Standard'}],'0.00'));
 assert.equal(policyFingerprint([],null),policyFingerprint(null,null));
 assert.notEqual(policyFingerprint([{label:'Standard',hours_before:1,refund_pct:100}],null),policyFingerprint([{label:'Standard',hours_before:2,refund_pct:100}],null));
});

test('booking summary opens details without nesting action controls',()=>{
 const {BookingListRow}=load('src/components/bookings/BookingListRow.tsx',{'react-native':rn,'../../lib/preferences':{usePreferences:fn=>fn({locale:'en-US'})},'../ui':{Label:'Label',Muted:'Muted'},'../StatusBadge':{StatusBadge:'StatusBadge'}});
 let opened=0,started=0;
 const action=jsx('Pressable',{onPress:()=>started++,children:'Start'});
 const booking={customer_name_snapshot:'Demo',branch_timezone_snapshot:'UTC',starts_at:'2026-10-10T12:00:00Z',currency:'USD',total_cents:4500,status:'CONFIRMED',payment_status:'UNPAID'};
 const tree=BookingListRow({booking,actions:action,onOpen:()=>opened++});
 const buttons=nodes(tree).filter(n=>n.type==='Pressable');assert.equal(buttons.length,2);
 assert.ok(!nodes(buttons[0]).includes(action));buttons[0].props.onPress();assert.equal(opened,1);
 action.props.onPress();assert.equal(started,1);assert.equal(opened,1);
});
test('browser payment view explains native Tap to Pay instead of silently omitting it',()=>{
 const {TerminalPanel}=load('src/components/terminal/TerminalPanel.tsx',{'../ui':{Card:'Card',Label:'Label',Muted:'Muted'}});
 const tree=TerminalPanel({});const copy=nodes(tree).flatMap(n=>[n.props?.children].flat().filter(x=>typeof x==='string')).join(' ');
 assert.match(copy,/Tap to Pay/);assert.match(copy,/not available in the browser/);
});


test('accessible text scales glyphs and line metrics together and respects opt-out and caps',()=>{
 const {Label}=load('src/components/ui.tsx',{'react-native':{...rn,useWindowDimensions:()=>({width:1024,fontScale:2}),Text:'Text',StyleSheet:{flatten:style=>style??{},create:style=>style}}});
 const accessible=Label({style:{fontSize:24,lineHeight:32},children:'Large heading'});
 assert.equal(accessible.props.allowFontScaling,false);
 assert.equal(accessible.props.style.at(-1).fontSize,48);
 assert.equal(accessible.props.style.at(-1).lineHeight,64);
 const capped=Label({maxFontSizeMultiplier:1.5,style:{fontSize:24,lineHeight:32}});
 assert.equal(capped.props.style.at(-1).fontSize,36);
 assert.equal(capped.props.style.at(-1).lineHeight,48);
 const uncapped=Label({maxFontSizeMultiplier:0,style:{fontSize:24}});
 assert.equal(uncapped.props.style.at(-1).fontSize,48);
 const fixed=Label({allowFontScaling:false,style:{fontSize:24,lineHeight:32},children:'Unscaled'});
 assert.equal(fixed.props.style.at(-1),null);
});

 test('Android retains native font scaling instead of the iOS measurement workaround',()=>{
 const {Label}=load('src/components/ui.tsx',{'react-native':{...rn,Platform:{OS:'android'},useWindowDimensions:()=>({width:400,fontScale:2}),Text:'Text',StyleSheet:{flatten:style=>style??{},create:style=>style}}});
 const text=Label({style:{fontSize:24,lineHeight:32},children:'Heading'});
 assert.equal(text.props.allowFontScaling,undefined);
 assert.equal(text.props.style.at(-1),null);
 });
