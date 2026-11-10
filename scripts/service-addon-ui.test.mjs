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
function fixture(actionState={}){
 let index=0,states=[],calls=[],drafts=[],leaveCalls=[];
 const org={id:'org',branch_scope:null}; const query={data:[addon],isPending:false,refetch(){query.error=undefined;}};
 const deps={axios:{isAxiosError:e=>!!e?.isAxiosError},
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{let i=index++;if(!(i in states))states[i]=initial;return [states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]}},
 '../design/theme':{fonts:{},useTheme:()=>({colors:{}})},
 '../lib/i18n':{useT:()=>(s,values={})=>s.replace(/\{\{(\w+)\}\}/g,(match,key)=>values[key]??match)},
 '../lib/organizations':{useOrganization:f=>f({organization:org}),permits:()=>true},
 '../lib/session':{errorText:e=>e.message,api:{patch:(...args)=>{calls.push(args);return Promise.resolve({})}}},
 '../lib/preferences':{usePreferences:{getState:()=>({locale:'en'})}},
 '../lib/money':{parseUsd:s=>s===''?null:Number(s)*100},
 '../lib/validationError':{LocalValidationError:Error},
 '../lib/addonTerms':{addonTerms},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({org,busy:false,uncertain:false,...actionState})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:value=>{drafts.push(value);return 'copy-draft'}},
 '../lib/unsavedChanges':{requestLeave:(fn,ids)=>{leaveCalls.push(ids);return Promise.resolve(false)}},
 '@tanstack/react-query':{useQuery:()=>query},
 };
 const module=load('src/components/ServiceTools.tsx',deps,'\nexports.Override=AddonOverride;exports.CopyAddons=CopyAddons;');
 return {query,module,calls,drafts,leaveCalls,render:(component,props)=>{index=0;const tree=component(props);return [...nodes(tree),...(typeof tree?.props?.children==='function'?nodes(tree.props.children(after=>{assert.equal(after,undefined);props.onClose?.()})):[])]},clear:()=>states=[]};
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
 n.find(n=>n.type==='Field'&&n.props.label==='Reason for copying these add-ons').props.onChangeText('Reason only draft');
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.match(f.drafts.at(-1),/Reason only draft/);
 n.find(n=>n.type==='Button'&&n.props.label==='Cancel').props.onPress({nativeEvent:{}});
 assert.equal(closed,false);
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 n.find(n=>n.type==='Button'&&n.props.label==='Keep editing').props.onPress();
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.equal(n.some(n=>n.type==='Button'&&n.props.label==='Discard changes'),false);
 assert.match(f.drafts.at(-1),/Reason only draft/);
 n.find(n=>n.type==='Button'&&n.props.label==='Cancel').props.onPress({nativeEvent:{}});
 n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 n.find(n=>n.type==='Button'&&n.props.label==='Discard changes').props.onPress({nativeEvent:{}});
 assert.equal(closed,true);
});
test('Offered switch opens audited override with inherited availability and never writes immediately',()=>{
 const f=fixture();let n=f.render(f.module.ServiceAddons,{service});
 n.find(x=>x.type==='Tabs'&&x.props.value==='catalog').props.onChange('availability');n=f.render(f.module.ServiceAddons,{service});
 const toggle=n.find(x=>x.type==='ToggleField');assert.equal(toggle.props.value,false);toggle.props.onChange(true);
 n=f.render(f.module.ServiceAddons,{service});const override=n.find(x=>x.type===f.module.Override);
 assert.equal(override.props.initialAvailability,'inherit');assert.equal(override.props.initialScope,'b:bs');assert.equal(f.calls.length,0);
});

test('copy dialog explains independent defaults and shows duration and audited confirmation',()=>{
 const f=fixture();const n=f.render(f.module.CopyAddons,{service,onClose(){}});
 assert.equal(n.find(x=>x.type==='Sheet').props.title,'Copy add-ons');
 assert.ok(n.some(x=>x.type==='Muted'&&String(x.props.children).includes('Branch and worker settings are not copied')));
 assert.ok(n.some(x=>x.type==='CheckField'&&x.props.label==='Extra · +10 min · $10.00'));
 assert.ok(n.some(x=>x.type==='CheckField'&&x.props.label==='I confirm the copied terms will become independent service defaults.'));
 const reason=n.find(x=>x.type==='Field');assert.equal(reason.props.required,true);assert.equal(reason.props.multiline,true);
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Copy selected').props.disabled,true);
});

test('availability editor identifies inherited terms and offers explicit audited save and cancel',()=>{
 const f=fixture();const n=f.render(f.module.Override,{service,addon,initialScope:'b:bs',onClose(){}});
 const form=n.find(x=>x.type==='FormSheet');assert.equal(form.props.cancelLabel,'Cancel');assert.equal(form.props.submitLabel,'Save setting');
 assert.equal(form.props.confirmationLabel,'I confirm this setting applies to new bookings for the selected scope.');
 assert.equal(form.props.fields.find(x=>x.key==='duration').placeholder,'Inherited: 10 min');
 assert.equal(form.props.fields.find(x=>x.key==='price').placeholder,'Inherited: 10.00');
 assert.equal(form.props.fields.find(x=>x.key==='reason').multiline,true);
 const summary=nodes(form.props.summary);assert.ok(summary.some(x=>x.type==='Muted'&&x.props.children==='Branch'));
 assert.ok(summary.some(x=>x.type==='Muted'&&x.props.children==='Inherited from Service default'));
});

test('copy source filters match the website and override reset remains a draft action',()=>{
 const f=fixture();const copy=f.render(f.module.CopyAddons,{service,onClose(){}});
 const picker=copy.find(x=>x.type==='ApiChoice');assert.equal(picker.props.params.has_addons,true);assert.deepEqual(Array.from(picker.props.excludeIds),['service']);
 f.clear();const override=f.render(f.module.Override,{service,addon,initialScope:'b:bs',onClose(){}}).find(x=>x.type==='FormSheet');
 assert.equal(override.props.title,'Edit Extra');assert.equal(override.props.resetAction.disabled,false);
 assert.equal(override.props.resetAction.values.available,'inherit');assert.equal(override.props.resetAction.values.price,'');assert.equal(override.props.resetAction.values.duration,'');
 assert.equal(f.calls.length,0);
});


test('uncertain add-on copy can be dismissed but cannot be submitted again',()=>{
 const f=fixture({uncertain:true});let closed=false;
 let n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Copy selected').props.disabled,true);
 const cancel=n.find(x=>x.type==='Button'&&x.props.label==='Cancel');
 assert.equal(cancel.props.disabled,false);
 cancel.props.onPress();assert.equal(closed,true);
});
test('in-flight add-on copy still blocks dismissal',()=>{
 const f=fixture({busy:true});let closed=false;
 const n=f.render(f.module.CopyAddons,{service,onClose(){closed=true}});
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.disabled,true);
 n.find(x=>x.type==='Sheet').props.beforeClose(()=>{closed=true});
 assert.equal(closed,false);
});


test('availability branch picker identifies disabled service scopes without changing selection IDs',()=>{
 const f=fixture();
 const scoped={...service,branch_services:[{...branch,is_active:true},{...branch,id:'disabled-attachment',branch_id:'disabled-branch',is_active:false,branch:{name:'Uptown'}}]};
 let n=f.render(f.module.ServiceAddons,{service:scoped});
 n.find(x=>x.type==='Tabs'&&x.props.value==='catalog').props.onChange('availability');
 n=f.render(f.module.ServiceAddons,{service:scoped});
 const picker=n.find(x=>x.type==='OptionPicker'&&x.props.label==='Branch to configure');
 assert.deepEqual(Array.from(picker.props.options,o=>[o.value,o.label]),[['b:bs','Branch'],['b:disabled-attachment','Uptown · Service disabled']]);
 picker.props.onChange('b:disabled-attachment');
 n=f.render(f.module.ServiceAddons,{service:scoped});
 assert.equal(n.find(x=>x.type==='OptionPicker'&&x.props.label==='Branch to configure').props.value,'b:disabled-attachment');
 assert.equal(f.calls.length,0);
});

test('addon catalog error locks launches, retains selected editor with retry, and hides it on forbidden',()=>{
 const f=fixture(),props={service};let tree=f.render(f.module.ServiceAddons,props);
 tree.find(n=>n.props.label==='Edit').props.onPress();tree=f.render(f.module.ServiceAddons,props);
 assert.ok(tree.some(n=>n.type==='ServiceAddonEditor'));
 f.query.error=Error('Offline');tree=f.render(f.module.ServiceAddons,props);
 assert.equal(tree.find(n=>n.props.label==='Add add-on').props.disabled,true);
 const editor=tree.find(n=>n.type==='ServiceAddonEditor');assert.equal(editor.props.loadError,'Offline');editor.props.retry();
 assert.equal(f.render(f.module.ServiceAddons,props).find(n=>n.type==='ServiceAddonEditor').props.loadError,undefined);
 for(const status of [401,403]){f.query.error={isAxiosError:true,response:{status},message:'Denied'};assert.equal(f.render(f.module.ServiceAddons,props).some(n=>n.type==='ServiceAddonEditor'),false);}
});
test('addon override read failure exposes recovery and refuses a direct write',()=>{
 const f=fixture();let retries=0;const tree=f.render(f.module.Override,{service,addon,initialScope:'b:bs',loadError:'Offline',retry:()=>retries++});
 const form=tree.find(n=>n.type==='FormSheet');assert.equal(form.props.disabled,true);assert.throws(()=>form.props.write({reason:'Reviewed terms'}),/Offline/);assert.equal(f.calls.length,0);
 nodes(form.props.summary).find(n=>n.type==='ErrorState').props.onRetry();assert.equal(retries,1);
});
