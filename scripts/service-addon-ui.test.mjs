import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps,extra=''){
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+extra,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;
}
const {addonTerms}=load('src/lib/addonTerms.ts',{});
const branch={id:'bs',branch_id:'b',branch:{name:'Branch'}};
const service={id:'service',base_currency:'USD',branch_services:[branch],service_workers:[]};
const addon={id:'a',name:'Extra',price_cents:1000,currency:'USD',duration_minutes:10,is_active:true,branch_overrides:[{branch_service_id:'bs',branch_service:{branch_id:'b'},is_available:false,price_override_cents:0}]};
function fixture(){
 let index=0,states=[],calls=[],drafts=[],leaveCalls=[];
 const org={id:'org',branch_scope:null};
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{let i=index++;if(!(i in states))states[i]=initial;return [states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]}},
 '../design/theme':{fonts:{},useTheme:()=>({colors:{}})},
 '../lib/i18n':{useT:()=>s=>s},
 '../lib/organizations':{useOrganization:f=>f({organization:org}),permits:()=>true},
 '../lib/session':{api:{patch:(...args)=>{calls.push(args);return Promise.resolve({})}}},
 '../lib/money':{parseUsd:s=>s===''?null:Number(s)*100},
 '../lib/validationError':{LocalValidationError:Error},
 '../lib/addonTerms':{addonTerms},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({org,busy:false,uncertain:false})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:value=>{drafts.push(value);return 'copy-draft'}},
 '../lib/unsavedChanges':{requestLeave:(fn,ids)=>{leaveCalls.push(ids);return Promise.resolve(false)}},
 '@tanstack/react-query':{useQuery:()=>({data:[addon],isPending:false})},
 };
 const module=load('src/components/ServiceTools.tsx',deps,'\nexports.Override=AddonOverride;exports.CopyAddons=CopyAddons;');
 return {module,calls,drafts,leaveCalls,render:(component,props)=>{index=0;return nodes(component(props))},clear:()=>states=[]};
}
test('availability reset keeps audit confirmation and sends explicit null inheritance values',async()=>{
 const f=fixture(); const n=f.render(f.module.Override,{service,addon,initialScope:'b:bs',reset:true,onClose(){}});
 const form=n.find(n=>n.type==='FormSheet');
 assert.equal(form.props.title,'Restore inherited defaults');assert.deepEqual(Array.from(form.props.permissions),['UPDATE_SERVICE']);
 assert.deepEqual(Array.from(form.props.fields,f=>f.key),['reason']);
 await form.props.write({reason:'Restore business defaults'});
 const body=f.calls[0][1];assert.equal(body.confirmation,true);assert.equal(body.reason,'Restore business defaults');
 for(const key of ['is_available','duration_override_minutes','price_override_cents'])assert.equal(body[key],null);
});
test('disabled inherited addon cannot be enabled through a forged form value',async()=>{
 const f=fixture();const n=f.render(f.module.Override,{service,addon:{...addon,is_active:false},initialScope:'b:bs',onClose(){}});
 const form=n.find(n=>n.type==='FormSheet');
 assert.equal(form.props.fields.find(x=>x.key==='available').options.some(o=>o.value==='true'),false);
 assert.throws(()=>form.props.write({available:'true',duration:'',price:'',reason:'Enable extra'}),/inherited setting/);
 assert.equal(f.calls.length,0);
});
test('addon translation action targets this add-on rather than the parent service',()=>{
 const f=fixture();let n=f.render(f.module.ServiceAddons,{service});
 n.find(n=>n.type==='Button'&&n.props.label==='Translations').props.onPress();
 n=f.render(f.module.ServiceAddons,{service});
 const translation=n.find(n=>n.type==='TranslationSheet');
 assert.equal(translation.props.entityId,'a');assert.equal(translation.props.orgId,'org');
});

test('copy dialog close respects the unsaved source/reason draft',()=>{
 const f=fixture();let closed=false;
 let n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.equal(f.drafts.at(-1),null);
 n.find(n=>n.type==='Field'&&n.props.label==='Reason').props.onChangeText('Reason only draft');
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.match(f.drafts.at(-1),/Reason only draft/);
 n.find(n=>n.type==='Sheet').props.beforeClose(()=>{closed=true});
 assert.equal(closed,false);
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 n.find(n=>n.type==='Button'&&n.props.label==='Keep editing').props.onPress();
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.equal(n.some(n=>n.type==='Button'&&n.props.label==='Discard changes'),false);
 assert.match(f.drafts.at(-1),/Reason only draft/);
 n.find(n=>n.type==='Sheet').props.beforeClose(()=>{closed=true});
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 n.find(n=>n.type==='Button'&&n.props.label==='Discard changes').props.onPress();
 assert.equal(closed,true);
});
test('Offered switch opens audited override with inherited availability and never writes immediately',()=>{
 const f=fixture();let n=f.render(f.module.ServiceAddons,{service});
 n.find(x=>x.type==='Tabs'&&x.props.value==='catalog').props.onChange('availability');n=f.render(f.module.ServiceAddons,{service});
 const toggle=n.find(x=>x.type==='ToggleField');assert.equal(toggle.props.value,false);toggle.props.onChange(true);
 n=f.render(f.module.ServiceAddons,{service});const override=n.find(x=>x.type===f.module.Override);
 assert.equal(override.props.initialAvailability,'inherit');assert.equal(override.props.initialScope,'b:bs');assert.equal(f.calls.length,0);
});
