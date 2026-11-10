import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(registrations=[]){
 let index=0,mutationIndex=0,states=[],writes=0;
 const mutations=Array.from({length:3},()=>({isPending:false,get isLocked(){return this.isPending},error:null,mutate(){writes++},reset(){this.error=null}}));
 const tax={ready:false,livemode:false,settings_status:'active',head_office:{line1:'123 Main',line2:'',city:'New York',state:'NY',postal_code:'10001'},active_registrations:registrations};
 const deps={
  './SettingsReadContext':{useSettingsRead:()=>null,useSettingsMutation:()=>mutations[mutationIndex++]},
  'react/jsx-runtime':{jsx,jsxs:jsx},
  react:{useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]}},
  '../design/theme':{useTheme:()=>({colors:{}})},
  '../lib/preferences':{usePreferences:f=>f({locale:'en'})},
  '../lib/i18n':{useT:()=>(s,values={})=>s.replace(/\{\{(.*?)\}\}/g,(_,key)=>values[key])},
  '../lib/session':{errorText:e=>e.message},
  '../hooks/useUnsavedChanges':{useUnsavedChanges(){}},
  '@tanstack/react-query':{useQueryClient:()=>({invalidateQueries(){}}),useMutation:()=>mutations[mutationIndex++]},
 };
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/OrganizationPayments.tsx','utf8')+'\nexports.TaxSettings=TaxSettings;',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 return {tax,mutations,get writes(){return writes},render(){index=0;mutationIndex=0;return nodes(exports.TaxSettings({orgId:'org',tax}))}};
}
const button=(n,label)=>n.find(x=>x.type==='Button'&&x.props.label===label);
test('tax setup identifies sandbox, required address fields and genuine empty registration guidance',()=>{
 const f=fixture();let n=f.render();
 assert.ok(n.some(x=>x.props.children==='Stripe Tax setup · Sandbox'));
 assert.ok(n.some(x=>x.props.children==='No active registrations. Stripe Tax will not collect tax until an applicable registration is added.'));
 for(const label of ['Street address','City','ZIP'])assert.equal(n.find(x=>x.type==='Field'&&x.props.label===label).props.required,true);
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Unit or suite').props.required,false);
 f.tax.livemode=true;n=f.render();assert.ok(n.some(x=>x.props.children==='Stripe Tax setup'));assert.equal(f.writes,0);
});
test('opening another registration clears old failure, reason and consent',()=>{
 const f=fixture([{id:'ny',state:'NY',active_from:1},{id:'ca',state:'CA',active_from:1}]);let n=f.render();
 button(n,'End registration').props.onPress();n=f.render();
 n.find(x=>x.type==='Field'&&x.props.label==='Reason for ending registration').props.onChangeText('Original reason');
 n.filter(x=>x.type==='CheckField').at(-1).props.onChange(true);f.mutations[2].error=new Error('Previous registration failed');
 n=f.render();assert.ok(n.some(x=>x.props.children==='Previous registration failed'));
 button(n,'Cancel').props.onPress();n=f.render();
 n.filter(x=>x.type==='Button'&&x.props.label==='End registration')[1].props.onPress();n=f.render();
 assert.equal(n.find(x=>x.type==='Sheet').props.title,'End CA registration?');
 assert.equal(n.some(x=>x.props.children==='Previous registration failed'),false);
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Reason for ending registration').props.value,'');
 assert.equal(n.filter(x=>x.type==='CheckField').at(-1).props.value,false);assert.equal(f.writes,0);
});
test('pending tax operations lock state selectors, address save and other registration actions',()=>{
 for(let pending=0;pending<3;pending++){
  const f=fixture([{id:'ny',state:'NY',active_from:1}]);let n=f.render();
  n.find(x=>x.type==='Field'&&x.props.label==='Street address').props.onChangeText('456 Main');f.mutations[pending].isPending=true;n=f.render();
  for(const label of ['State','State to register'])assert.equal(n.find(x=>x.type==='OptionPicker'&&x.props.label===label).props.disabled,true);
  for(const label of ['Save tax head office','End registration','Add sandbox registration'])assert.equal(button(n,label).props.disabled,true);
  assert.ok(n.filter(x=>x.type==='Field').every(x=>x.props.editable===false));assert.equal(f.writes,0);
 }
});
