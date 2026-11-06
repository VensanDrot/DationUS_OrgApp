import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(path,deps={}) {
 const exports={}; vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:n=>{if(!(n in deps))throw Error(n);return deps[n];}});return exports;
}
const helpers=load('src/lib/accountSettings.ts');
test('phone normalization and request match the website contract without silently truncating a country code',()=>{
 assert.equal(helpers.formatPhoneDigits('(555) 123-4567'),'555-123-4567');
 assert.equal(helpers.phoneRequest('(555) 123 4567').phone,'+1 555-123-4567');
 for(const value of ['555','25551234567','+44 1234567890','555123456789',''])assert.throws(()=>helpers.phoneRequest(value));
});
test('email challenge must match the expected verification stage',()=>{
 const value={challenge:'a'.repeat(43),email:'test@example.com',stage:'old'};
 assert.equal(helpers.emailChallenge(value,'old'),value);
 for(const other of [null,{}, {...value,stage:'new'}, {...value,challenge:'bad'}, {...value,email:''}])assert.throws(()=>helpers.emailChallenge(other,'old'));
});
test('password validation checks UTF-8 bytes, not just character count',()=>{
 const valid=p=>helpers.passwordRequirements(p).every(r=>r.ok);
 assert.ok(valid('Password1')); assert.ok(valid('A1'+'a'.repeat(70)));
 assert.equal(valid('A1'+'a'.repeat(71)),false); assert.equal(valid('A1'+'😀'.repeat(18)),false);
 for(const p of ['short1A','alllowercase1','NO_NUMBERS'])assert.equal(valid(p),false);
});
function fixture(kind, {trustCleanupFails=false}={}) {
 let slots=[],cursor=0,user={id:'user-1'},calls=[],cleared=0,routes=[],pendingRequests=[];
 let reply=async()=>({data:{}}), refreshError=null,refetches=0;
 let data=[{id:'phone-1',phone:'+1 555-123-4567',is_primary:false}];
 const jsx=(type,props)=>({type,props});
 const react={useState:(initial)=>{const n=cursor++;if(!(n in slots))slots[n]=initial;return [slots[n],v=>slots[n]=typeof v==='function'?v(slots[n]):v];},useRef:(initial)=>{const n=cursor++;if(!(n in slots))slots[n]={current:initial};return slots[n];}};
 const invoke=(method,url,body)=>{calls.push({method,url,body});const p=Promise.resolve().then(()=>reply(method,url,body));pendingRequests.push(p);return p;};
 const session={useSession:{getState:()=>({user})},api:Object.fromEntries(['get','post','patch','delete'].map(m=>[m,(url,body)=>invoke(m,url,body)])),errorText:e=>e.message,discardRestoredSession:async()=>{cleared++;user=null;}};
 const deps={react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable'},'@tanstack/react-query':{useQuery:()=>({data,isPending:false,error:null,refetch:async()=>{refetches++;return {error:refreshError};}})},'lucide-react-native':Object.fromEntries(['Eye','EyeOff','Check','Phone','Plus','Star','Trash2'].map(v=>[v,v])),'expo-router':{router:{replace:v=>routes.push(v)}},'./ui':Object.fromEntries(['Card','Label','Muted','Button'].map(v=>[v,v])),'./Field':{Field:'Field'},'./Sheet':{Sheet:'Sheet'},'./SheetPresence':{SheetPresence:'SheetPresence'},'./BiometricSettings':{BiometricSettings:'BiometricSettings'},'./PushNotifications':{PushNotificationSettings:'PushNotificationSettings'},'../lib/session':session,'../hooks/useUnsavedChanges':{useUnsavedChanges(){}},'../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../lib/accountSettings':helpers};
 deps['../lib/trustedDeviceVault']={clearDeviceTrust:async id=>{assert.equal(id,'user-1');if(trustCleanupFails)throw Error('Secure storage unavailable');}};
 deps['./OtpInput']={OtpInput:'OtpInput'};
 deps['./TrustedDevices']={TrustedDevices:'TrustedDevices'};
 const module=load('src/components/AccountSettingsForms.tsx',deps);
 function flatten(n){if(!n||typeof n!=='object')return [];if(Array.isArray(n))return n.flatMap(flatten);return [n,...flatten(n.props?.children)];}
 const render=()=>{cursor=0;return flatten(module[kind]({userId:'user-1',email:'old@example.com'}));};
 const button=label=>{const b=render().find(n=>n.type==='Button'&&(n.props.accessibilityLabel??n.props.label)===label);assert.ok(b,`Missing ${label}`);return b.props;};
 const settle=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
 return {render,button,calls,routes,cleared:()=>cleared,refetches:()=>refetches,reply:f=>reply=f,user:u=>user=u,refreshError:e=>refreshError=e,settle,
  field:(label,value)=>{const f=render().find(n=>n.props?.label===label&&n.type!=='Button');assert.ok(f,`Missing field ${label}`);(f.props.onChangeText??f.props.onChange)(value);},
  press:async label=>{button(label).onPress();await settle();},
 };
}
test('email change verifies current then new address and clears local trust only after success',async()=>{
 const f=fixture('EmailChange'); f.reply(async(_,url)=>({data:{challenge:(url.endsWith('verify-old')?'b':'a').repeat(43),email:url.endsWith('verify-old')?'new@example.com':'old@example.com',stage:url.endsWith('verify-old')?'new':'old'}}));
 await f.press('Change email address'); f.field('New email address',' New@Example.com ');await f.press('Send code to current email');
 assert.equal(f.calls[0].body.new_email,'new@example.com');assert.equal(f.cleared(),0);
 f.field('Verification code','123456');await f.press('Confirm current email');assert.equal(f.calls[1].body.challenge,'a'.repeat(43));assert.equal(f.cleared(),0);
 f.field('Verification code','654321');await f.press('Verify & update');assert.equal(f.calls[2].url,'/auth/me/email/verify');assert.equal(f.calls[2].body.challenge,'b'.repeat(43));assert.equal(f.cleared(),1);assert.equal(f.routes[0].pathname,'/login');
});
test('a failed code stays on its stage; duplicate taps make one request',async()=>{
 const f=fixture('EmailChange');let finish;f.reply(()=>new Promise(r=>finish=r));
 await f.press('Change email address');f.field('New email address','new@example.com');const b=f.button('Send code to current email');b.onPress();b.onPress();await f.settle();assert.equal(f.calls.length,1);
 finish({data:{challenge:'a'.repeat(43),email:'old@example.com',stage:'old'}});await f.settle();
 f.reply(async()=>{throw Object.assign(Error('Invalid code'),{response:{status:400}});});f.field('Verification code','123456');await f.press('Confirm current email');
 assert.ok(f.button('Confirm current email'));assert.equal(f.cleared(),0);
});
test('email response cannot replace the next signed-in account',async()=>{
 const f=fixture('EmailChange');let finish;f.reply(()=>new Promise(r=>finish=r));await f.press('Change email address');f.field('New email address','new@example.com');await f.press('Send code to current email');f.user({id:'user-2'});finish({data:{challenge:'a'.repeat(43),email:'old@example.com',stage:'old'}});await f.settle();assert.equal(f.cleared(),0);assert.equal(f.routes.length,0);assert.ok(f.button('Send code to current email'));
});
test('an uncertain final email change cannot be submitted again',async()=>{
 const f=fixture('EmailChange');f.reply(async(_,url)=>{if(url.endsWith('/verify'))throw Error('Connection lost');return {data:{challenge:'a'.repeat(43),email:'test@example.com',stage:url.endsWith('verify-old')?'new':'old'}};});
 await f.press('Change email address');f.field('New email address','new@example.com');await f.press('Send code to current email');f.field('Verification code','123456');await f.press('Confirm current email');f.field('Verification code','654321');await f.press('Verify & update');
 assert.ok(f.button('Back to sign in'));assert.equal(f.render().filter(n=>n.props?.label==='Verify & update').length,0);assert.equal(f.cleared(),0);
});
test('password mismatch blocks submission and success returns to login with no stored trust',async()=>{
 const f=fixture('AccountSecurity');f.field('Current password','Oldpass1');f.field('New password','Newpass1');f.field('Confirm new password','mismatch');assert.equal(f.button('Update password').disabled,true);await f.press('Update password');assert.equal(f.calls.length,0);
 f.field('Confirm new password','Newpass1');await f.press('Update password');assert.equal(f.calls[0].url,'/auth/change-password');assert.equal(f.calls[0].body.current_password,'Oldpass1');assert.equal(f.cleared(),1);assert.equal(f.routes[0].params.notice,'password');
});
test('logout-all requires confirmation and an ambiguous failure blocks another revoke',async()=>{
 const f=fixture('AccountSecurity');f.reply(async()=>{throw Error('Connection lost');});await f.press('Sign out everywhere');assert.equal(f.calls.length,0);assert.ok(f.render().some(n=>n.type==='Sheet'));
 await f.press('Sign out');assert.equal(f.calls.length,1);assert.equal(f.render().some(n=>n.type==='Sheet'),false);assert.equal(f.button('Sign out everywhere').disabled,true);assert.ok(f.button('Back to sign in'));
});
test('phone creation uses formatted request and reloads; uncertain writes require refresh',async()=>{
 const f=fixture('AccountPhones');await f.press('Add number');f.field('US phone number (+1)','(555) 123-4567');await f.press('Add');assert.equal(f.calls[0].body.phone,'+1 555-123-4567');assert.equal(f.refetches(),1);
 f.reply(async()=>{throw Error('Connection lost');});await f.press('Set primary');assert.equal(f.button('Set primary').disabled,true);assert.ok(f.button('Refresh'));await f.press('Refresh');assert.equal(f.button('Set primary').disabled,false);
});
test('phone removal requires confirmation and is scoped to its id; stale account cannot write',async()=>{
 const f=fixture('AccountPhones');await f.press('Remove');assert.equal(f.calls.length,0);const sheet=f.render().find(n=>n.type==='Sheet');const children=Array.isArray(sheet.props.children)?sheet.props.children:[];children.find(n=>n?.type==='Button'&&n.props.variant==='danger').props.onPress();await f.settle();assert.equal(f.calls[0].url,'/auth/me/phones/phone-1');assert.equal(f.calls[0].method,'delete');
 f.user({id:'user-2'});await f.press('Set primary');assert.equal(f.calls.length,1);
});

test('unknown account-write outcomes include timeouts and server errors',()=>{
 for(const value of [null,Error('offline'),{response:{status:408}},{response:{status:500}}])assert.equal(helpers.accountWriteUncertain(value),true);
 for(const status of [400,403,409,422])assert.equal(helpers.accountWriteUncertain({response:{status}}),false);
});
const handoff=load('src/lib/customerHandoff.ts');
test('customer handoffs allow only fixed routes and opaque tokens',()=>{
 for(const kind of ['pay','save-card','customer-invite'])assert.equal(handoff.customerFlowPath(kind,'a'.repeat(43)),`/${kind}/${'a'.repeat(43)}`);
 for(const token of [undefined,['a'.repeat(43)],'https://evil.example/path','../profile','a'.repeat(257),'short'])assert.throws(()=>handoff.customerFlowPath('pay',token));
 assert.throws(()=>handoff.customerFlowPath('https://evil.example','a'.repeat(43)));
});
test('handoff URLs stay on the configured website and reject unsafe configuration',()=>{
 let base='https://org.example.test';
 const deps={'react-native':{Linking:{}}};const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/links.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:n=>deps[n],URL,__DEV__:false,process:{env:{get EXPO_PUBLIC_ORG_WEB_URL(){return base;}}}});
 assert.equal(exports.orgWebsiteUrl(handoff.customerFlowPath('pay','a'.repeat(43))),`https://org.example.test/pay/${'a'.repeat(43)}`);
 for(const value of ['http://org.example.test','https://user:password@org.example.test','javascript:alert(1)']){base=value;assert.throws(()=>exports.orgWebsiteUrl('/pay/token'));}
});

test('full US number paste submits the intended digits; invalid input never becomes a valid prefix',async()=>{
 for (const input of ['+1 (555) 123-4567','1-555-123-4567','(555) 123-4567']) {
  const f=fixture('AccountPhones'); await f.press('Add number'); f.field('US phone number (+1)',input); assert.equal(f.button('Add').disabled,false); await f.press('Add'); assert.equal(f.calls[0].body.phone,'+1 555-123-4567');
 }
 for (const input of ['+44 1234567890','555123456789','+33 12345678']) {
  const f=fixture('AccountPhones'); await f.press('Add number'); f.field('US phone number (+1)',input); assert.equal(f.button('Add').disabled,true); await f.press('Add'); assert.equal(f.calls.length,0);
 }
});


test('completed password change clears the obsolete session even if optional trust cleanup fails',async()=>{
 const f=fixture('AccountSecurity',{trustCleanupFails:true});
 f.field('Current password','Oldpass1');f.field('New password','Newpass1');f.field('Confirm new password','Newpass1');
 await f.press('Update password');await f.settle();
 assert.equal(f.cleared(),1);assert.equal(f.routes[0].pathname,'/login');assert.equal(f.routes[0].params.notice,'password');
});
