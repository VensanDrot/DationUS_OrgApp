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
 const posts=[],opened=[];let preflight=requests, actor='user';
 const organization={id:'org'};const useOrganization=Object.assign(f=>f({organization}),{getState:()=>({organization,mode:'management'})});
 const api={get:async()=>({data:preflight}),post:async(url,body)=>{posts.push({url,body});return {data:{...request,expires_at:'2099-01-01',email_sent:body.send_email}}}};
 const action={user:{id:'user'},busy:false,uncertain:false,error:'',run:async write=>{try{return await write();}catch(e){action.error=e.message;}},refresh:async()=>{}};
 let index=0,now=Date.parse('2026-10-09T12:00:00Z');const states=[];
 const deps={...basic,
 'react-native':{...basic['react-native'],Linking:{openURL:async url=>opened.push(url)}},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},
 './ActionFeedback':{ActionFeedback:'ActionFeedback'},'./ToggleField':{ToggleField:'ToggleField'},
 react:{useState:init=>{let i=index++;if(!(i in states))states[i]=init;return [states[i],v=>states[i]=v];}},
 '../hooks/useNow':{useNow:()=>now},
 '../lib/validationError':{LocalValidationError:Error},
 '../lib/session':{api,errorText:()=>'',useSession:{getState:()=>({user:{id:actor}})}},
 '../lib/organizations':{permits:()=>true,useOrganization},
 '@tanstack/react-query':{useQuery:o=>({data:o.queryKey.includes('customer-cards')?cards:requests,isPending:false})},
 './SheetPresence':{SheetPresence:'Presence'},'./Sheet':{Sheet:'Sheet'},'./FormSheet':{FormSheet:'FormSheet'},
 './PageElements':{ErrorState:'ErrorState'},'./LoadingState':{LoadingState:'LoadingState'},'./StatusBadge':{StatusBadge:'StatusBadge'},
 './CustomerPresentation':{CustomerSection:'CustomerSection',CustomerAccountProfile:'CustomerAccountProfile'},
 'react-native-qrcode-svg':{default:'QRCode',__esModule:true},
 };
 const {Test}=load('src/components/CustomerTools.tsx',deps,'\nexports.Test=CustomerCards;');
 const render=()=>{index=0;return nodes(Test({customerId:'customer'}));};
 return {render,posts,opened,action,setPreflight:value=>preflight=value,setActor:value=>actor=value,advance:()=>now+=120000,button:label=>render().find(n=>n.type==='Button'&&n.props.label===label)};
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
