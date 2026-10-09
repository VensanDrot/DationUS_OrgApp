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
 let index=0,now=Date.parse('2026-10-09T12:00:00Z');const states=[];
 const deps={...basic,
 react:{useState:init=>{let i=index++;if(!(i in states))states[i]=init;return [states[i],v=>states[i]=v];}},
 '../hooks/useNow':{useNow:()=>now},
 '../lib/validationError':{LocalValidationError:Error},
 '../lib/session':{api:{},errorText:()=>''},
 '../lib/organizations':{permits:()=>true,useOrganization:f=>f({organization:{id:'org'}})},
 '@tanstack/react-query':{useQuery:o=>({data:o.queryKey.includes('customer-cards')?cards:requests,isPending:false})},
 './SheetPresence':{SheetPresence:'Presence'},'./Sheet':{Sheet:'Sheet'},'./FormSheet':{FormSheet:'FormSheet'},
 './PageElements':{ErrorState:'ErrorState'},'./LoadingState':{LoadingState:'LoadingState'},'./StatusBadge':{StatusBadge:'StatusBadge'},
 './CustomerPresentation':{CustomerSection:'CustomerSection',CustomerAccountProfile:'CustomerAccountProfile'},
 'react-native-qrcode-svg':{default:'QRCode',__esModule:true},
 };
 const {Test}=load('src/components/CustomerTools.tsx',deps,'\nexports.Test=CustomerCards;');
 const render=()=>{index=0;return nodes(Test({customerId:'customer'}));};
 return {render,advance:()=>now+=120000,button:label=>render().find(n=>n.type==='Button'&&n.props.label===label)};
}
const request={id:'r',status:'OPEN',expires_at:'2026-10-09T12:01:00Z',card_save_url:'https://example.test/save-card/token'};
test('active card request prevents duplicate creation and expired requests stop sharing even in an open dialog',()=>{
 const f=cardsFixture([request]);
 assert.equal(f.button('Request a saved card'),undefined);
 f.button('Share link or QR code').props.onPress();
 assert.ok(f.button('Share link'));
 f.advance();
 assert.equal(f.button('Share link'),undefined);
 assert.equal(f.button('Share link or QR code'),undefined);
 assert.ok(f.button('Request a saved card'));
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
 f.button('Request a saved card').props.onPress();
 assert.equal(f.render().find(n=>n.type==='FormSheet').props.fields.find(f=>f.key==='send_email').initial,false);
});
