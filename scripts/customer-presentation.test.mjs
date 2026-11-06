import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps,extra=''){
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,URL,__DEV__:true,require:k=>{assert.ok(k in deps,k);return deps[k];}});return exports;
}
const basic={
 './CardBrandIcon':{CardBrandIcon:'CardBrandIcon'},
 'react/jsx-runtime':{jsx,jsxs:jsx},
 'react-native':{useWindowDimensions:()=>({width:402}),Image:'Image',View:'View',Share:{share:()=>{throw Error('Must not share in this test');}}},
 'lucide-react-native':new Proxy({},{get:(_,k)=>k}),
 './ui':{Card:'Card',Label:'Label',Muted:'Muted',Button:'Button'},
 '../design/theme':{fonts:{},useTheme:()=>({colors:{}})},
 '../lib/i18n':{useT:()=>s=>s},
 '../lib/preferences':{usePreferences:f=>f({locale:'en'})},
};
const presentation=load('src/components/CustomerPresentation.tsx',basic);
const shared={shares_account_contacts:true,user:{first_name:'Shared',last_name:'Name',avatar_url:'https://example.test/avatar.png',verified_at:'2026-10-01'},account_emails:[{value:'shared@example.test',source:'account'}],account_phones:[]};
test('shared customer identity and contacts render only when sharing is enabled',()=>{
 assert.equal(presentation.CustomerAccountProfile({customer:{...shared,shares_account_contacts:false}}),null);
 const hidden=presentation.SharedCustomerContacts({customer:{...shared,shares_account_contacts:false}});
 assert.equal(nodes(hidden).some(n=>n.type==='Image'),false);
 assert.equal(nodes(hidden).some(n=>n.type===presentation.CustomerContactList),false);
 const visible=presentation.SharedCustomerContacts({customer:shared});
 assert.equal(nodes(visible).filter(n=>n.type==='Image').length,1);
 assert.equal(nodes(visible).find(n=>n.type===presentation.CustomerContactList).props.contacts[0].value,'shared@example.test');
 assert.ok(presentation.CustomerAccountProfile({customer:shared}));
});
function cardsFixture(requests=[],cards=[]){
 class LocalValidationError extends Error {}
 const posts=[],opened=[];let preflight=requests, actor='user', readError=null, writeError=null;
 const organization={id:'org'};const useOrganization=Object.assign(f=>f({organization}),{getState:()=>({organization,mode:'management'})});
 const api={get:async()=>{if(readError)throw readError;return {data:preflight};},post:async(url,body)=>{posts.push({url,body});if(writeError)throw writeError;return {data:{...request,expires_at:'2099-01-01',email_sent:body.send_email}}}};
 const action={user:{id:'user'},busy:false,uncertain:false,error:'',run:async write=>{try{return await write();}catch(e){action.error=e.message;action.uncertain=!(e instanceof LocalValidationError);}},refresh:async()=>{}};
 let index=0,now=Date.parse('2026-10-09T12:00:00Z');const states=[];
 const deps={...basic,
 'react-native':{...basic['react-native'],Linking:{openURL:async url=>opened.push(url)}},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},
 './ActionFeedback':{ActionFeedback:'ActionFeedback'},'./ToggleField':{ToggleField:'ToggleField'},
 react:{useState:init=>{let i=index++;if(!(i in states))states[i]=init;return [states[i],v=>states[i]=v];}},
 '../hooks/useNow':{useNow:()=>now},
 '../lib/validationError':{LocalValidationError},
 '../lib/session':{api,errorText:(_e,fallback)=>fallback,useSession:{getState:()=>({user:{id:actor}})}},
 '../lib/organizations':{permits:()=>true,useOrganization},
 '@tanstack/react-query':{useQuery:o=>({data:o.queryKey.includes('customer-cards')?cards:requests,isPending:false})},
 './SheetPresence':{SheetPresence:'Presence'},'./Sheet':{Sheet:'Sheet'},'./FormSheet':{FormSheet:'FormSheet'},
 './PageElements':{ErrorState:'ErrorState'},'./LoadingState':{LoadingState:'LoadingState'},'./StatusBadge':{StatusBadge:'StatusBadge'},
 './CustomerPresentation':{CustomerSection:'CustomerSection',CustomerAccountProfile:'CustomerAccountProfile',CustomerAccountAvatar:'CustomerAccountAvatar'},
 'react-native-qrcode-svg':{default:'QRCode',__esModule:true},
 };
 const {Test,CustomerTools}=load('src/components/CustomerTools.tsx',deps,'\nexports.Test=CustomerCards;');
 const render=()=>{index=0;return nodes(Test({customerId:'customer'}));};
 return {setReadError:e=>readError=e,setWriteError:e=>writeError=e,renderCustomer:customer=>{index=0;return nodes(CustomerTools({customer}));},render,posts,opened,action,setPreflight:value=>preflight=value,setActor:value=>actor=value,advance:()=>now+=120000,button:label=>render().find(n=>n.type==='Button'&&n.props.label===label)};
}
const request={id:'r',status:'OPEN',expires_at:'2026-10-09T12:01:00Z',card_save_url:'https://example.test/save-card/token'};
test('active card request prevents duplicate creation and expired requests stop sharing even in an open dialog',()=>{
 const f=cardsFixture([request]);
 assert.equal(f.button('Request card save'),undefined);
 f.button('Share link or QR code').props.onPress();
 assert.ok(f.button('Share link'));
 f.advance();
 assert.equal(f.button('Share link'),undefined);
 assert.equal(f.button('Share link or QR code'),undefined);
 assert.ok(f.button('Request card save'));
 assert.ok(f.render().some(n=>n.type==='StatusBadge'&&n.props.status==='EXPIRED'));
});
test('server-updated card request stops exposing the share action and QR',()=>{
 const r={...request};const f=cardsFixture([r]);f.button('Share link or QR code').props.onPress();
 r.status='SAVED';assert.equal(f.button('Share link'),undefined);
 assert.equal(f.render().some(n=>n.type==='QRCode'),false);
});
test('booking-only cards cannot be made default; card-save email remains opt-in',()=>{
 const f=cardsFixture([],[{id:'card',card_brand:'visa',card_last4:'4242',saved_at:'2026-10-01',authorized_booking_ids:['booking']}]);
 assert.equal(f.button('Make default'),undefined);assert.ok(f.button('Remove card'));
 assert.equal(f.render().find(n=>n.type==='ToggleField').props.value,false);
});

test('inline card-save creation keeps email opt-in and opens the returned QR',async()=>{
 const f=cardsFixture();await f.button('Request card save').props.onPress();
 assert.equal(f.posts.length,1);assert.equal(f.posts[0].body.send_email,false);
 assert.ok(f.button('Open'));assert.ok(f.button('Cancel this request'));
 await f.button('Open').props.onPress();assert.deepEqual(f.opened,[request.card_save_url]);
});
test('inline card-save creation reuses an active request discovered during preflight',async()=>{
 const f=cardsFixture();f.setPreflight([{...request,expires_at:'2099-01-01'}]);
 await f.button('Request card save').props.onPress();assert.equal(f.posts.length,0);assert.ok(f.button('Share link'));
});
test('account changes during preflight cannot create a card-save request',async()=>{
 const f=cardsFixture();f.setActor('another-user');await f.button('Request card save').props.onPress();
 assert.equal(f.posts.length,0);assert.match(f.action.error,/account changed/);
});

test('pending portal invitation replaces the unlinked empty state without exposing shared identity',()=>{
 const f=cardsFixture();const customer={id:'customer',is_linked:false,shares_account_contacts:false,invites:[],pending_invite:{email:'invite@example.test',expires_at:'2099-01-01'}};
 const pending=f.renderCustomer(customer);
 assert.equal(pending.some(x=>x.props.children==='No linked account yet.'),false);
 assert.ok(pending.some(x=>x.props.children==='Invitation sent to {{email}} and expires {{date}}.'));
 const none=f.renderCustomer({...customer,pending_invite:null});assert.ok(none.some(x=>x.props.children==='No linked account yet.'));
 assert.equal(f.posts.length,0);
});

 test('account avatar uses business initials and never exposes an unshared account image',()=>{
 const customer={...shared,first_name:'Business'};
 const visible=presentation.CustomerAccountAvatar({customer});
 assert.equal(visible.type,'Image');assert.equal(visible.props.source.uri,shared.user.avatar_url);
 const privateAvatar=presentation.CustomerAccountAvatar({customer:{...customer,shares_account_contacts:false}});
 assert.equal(nodes(privateAvatar).some(n=>n.type==='Image'),false);
 assert.ok(nodes(privateAvatar).some(n=>n.props.children==='B'));
 const absent=presentation.CustomerAccountAvatar({customer:{...customer,user:null,first_name:''}});
 assert.ok(nodes(absent).some(n=>n.props.children==='C'));
 });


test('saved-card removal identifies the action and explains default replacement without writing on open',()=>{
 for (const is_default of [true,false]) {
  const f=cardsFixture([],[{id:'card',card_brand:'visa',card_last4:'4242',saved_at:'2026-10-01',is_default}]);
  f.button('Remove card').props.onPress();
  const sheet=f.render().find(n=>n.type==='FormSheet');
  assert.equal(sheet.props.title,'Remove saved card?');
  assert.equal(sheet.props.submitLabel,'Remove card');
  assert.equal(sheet.props.submitVariant,'danger');
  assert.equal(sheet.props.cancelLabel,'Cancel');
  assert.equal(nodes(sheet.props.summary).some(n=>n.props.children==='The next most recently saved card, if available, becomes the default.'),is_default);
  assert.equal(f.posts.length,0);
  sheet.props.onClose();
  assert.equal(f.render().some(n=>n.type==='FormSheet'),false);
 }
});


test('booking-only authorization takes precedence over default-card presentation',()=>{
 const card={id:'card',card_brand:'visa',card_last4:'4242',saved_at:'2026-10-01',is_default:true};
 const standard=cardsFixture([],[card]);
 assert.ok(standard.render().some(n=>n.type==='Star'));
 const restricted=cardsFixture([],[{...card,authorized_booking_ids:['booking']}]);
 assert.equal(restricted.render().some(n=>n.type==='Star'),false);
 assert.ok(restricted.render().some(n=>n.props.children==='Booking only'));
 assert.equal(restricted.button('Make default'),undefined);
});


test('failed card-link preflight is retryable without a write; failed creation remains uncertain',async()=>{
 const f=cardsFixture();f.setReadError(new Error('timeout'));
 await f.button('Request card save').props.onPress();
 assert.equal(f.posts.length,0);assert.equal(f.action.uncertain,false);
 assert.equal(f.action.error,'Unable to load. Try again.');
 assert.equal(f.button('Request card save').props.disabled,false);
 f.setReadError(null);f.setWriteError(new Error('lost response'));
 await f.button('Request card save').props.onPress();
 assert.equal(f.posts.length,1);assert.equal(f.action.uncertain,true);
 assert.equal(f.button('Request card save').props.disabled,true);
});

test('linked accounts without a verification date do not claim verification',()=>{
 const unverified=nodes(presentation.CustomerAccountProfile({customer:{...shared,user:{...shared.user,verified_at:null}}}));
 assert.ok(unverified.some(n=>n.props.children==='Connected customer account'));
 assert.equal(unverified.some(n=>String(n.props.children).startsWith('Verified')),false);
 const verified=nodes(presentation.CustomerAccountProfile({customer:shared}));
 assert.ok(verified.some(n=>n.props.children==='Verified {{date}}'));
});
