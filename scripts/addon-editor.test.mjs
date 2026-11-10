import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;}
const {parseUsd}=load('src/lib/money.ts',{});
const {addonEditorPayload:payload}=load('src/lib/addonEditor.ts',{'./money':{parseUsd},'./validationError':{LocalValidationError:Error}});
const draft={name:' Extra ',description:' ',duration:'0',price:'0.00',tax:null,reason:'Valid reason'};
test('addon editor preserves zero values, inheritance and audit without changing active/order flags',()=>{
 const p=payload(draft,'USD');assert.equal(p.price_cents,0);assert.equal(p.duration_minutes,0);assert.equal(p.stripe_tax_code,null);assert.equal(p.description,null);assert.equal(p.name,'Extra');assert.equal(p.confirmation,true);assert.equal('is_active' in p,false);assert.equal('sort_order' in p,false);
});
test('addon editor rejects malformed price/time/tax and missing audit reasons',()=>{
 for(const patch of [{price:'1e3'},{price:'1.999'},{duration:'0.5'},{duration:'1441'},{duration:''},{tax:'random'},{reason:'x'},{name:' '}])assert.throws(()=>payload({...draft,...patch},'USD'));
 assert.equal(payload({...draft,price:'12,50',tax:'txcd_20030000'},'EUR').price_cents,1250);
});
function fixture(){
 let states=[],index=0,drafts=[],calls=[],closed=false;
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{let i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return [states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({org:{id:'org'},user:{id:'user'},busy:false,uncertain:false,run:async f=>f()})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:v=>drafts.push(v)},
 '../lib/addonEditor':{addonEditorPayload:payload},
 '../lib/i18n':{useT:()=>s=>s},
 '../design/theme':{useTheme:()=>({colors:{border:'#ddd'}})},
 '../lib/organizations':{permits:()=>true},
 '../lib/session':{api:{patch:async(...args)=>calls.push(args),post:async(...args)=>calls.push(args)}},
 };
 const {ServiceAddonEditor}=load('src/components/ServiceAddonEditor.tsx',deps);
 const props={service:{id:'s',base_currency:'USD'},addon:{id:'a',name:'Extra',description:'',duration_minutes:10,price_cents:1234,currency:'EUR',is_active:false,sort_order:7},onClose:()=>closed=true};
 return {props,render:()=>{index=0;const tree=ServiceAddonEditor(props);return [...nodes(tree),...nodes(tree.props.children(after=>{assert.equal(after,undefined);closed=true;}))];},calls,drafts,isClosed:()=>closed};
}
test('editing an addon keeps its currency and requires renewed confirmation after changing values',async()=>{
 const f=fixture();let n=f.render();
 n.find(x=>x.type==='Field'&&x.props.label==='Reason for changing this add-on').props.onChangeText('Update extra');
 n=f.render();n.find(x=>x.type==='CheckField').props.onChange(true);
 n=f.render();assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Save add-on').props.disabled,false);
 n.find(x=>x.type==='Field'&&x.props.label==='Name').props.onChangeText('New Extra');
 n=f.render();assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Save add-on').props.disabled,true);
 n.find(x=>x.type==='CheckField').props.onChange(true);n=f.render();
 await n.find(x=>x.type==='Button'&&x.props.label==='Save add-on').props.onPress();
 await Promise.resolve();await Promise.resolve();
 assert.equal(f.calls[0][0],'/orgs/org/services/s/addons/a');assert.equal(f.calls[0][1].currency,'EUR');assert.equal(f.calls[0][1].price_cents,1234);assert.equal('is_active' in f.calls[0][1],false);
});
test('editor discard confirmation remains inside its sheet and Keep editing preserves fields',()=>{
 const f=fixture();let n=f.render();n.find(x=>x.type==='Field'&&x.props.label==='Name').props.onChangeText('Changed');n=f.render();
 let dismissed=false;n.find(x=>x.type==='Sheet').props.beforeClose(()=>dismissed=true);n=f.render();
 assert.equal(dismissed,false);n.find(x=>x.type==='Button'&&x.props.label==='Keep editing').props.onPress();n=f.render();assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Name').props.value,'Changed');
 n.find(x=>x.type==='Sheet').props.beforeClose(()=>dismissed=true);n=f.render();n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();assert.equal(dismissed,true);
});
test('shared modal forms confirm discard inside the same sheet before dismissal',()=>{
 let index=0,states=[];
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{let i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return [states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({busy:false,uncertain:false})},
 '../design/theme':{useTheme:()=>({colors:{}})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:()=> 'draft'},
 '../lib/i18n':{useT:()=>s=>s},
 '../lib/unsavedChanges':{requestLeave:()=>{throw Error('Global modal confirmation must not be used for a modal form');}},
 };
 const {FormSheet}=load('src/components/FormSheet.tsx',deps);
 const render=()=>{index=0;return nodes(FormSheet({title:'Override',fields:[{key:'reason',label:'Reason'}],permissions:['UPDATE_SERVICE'],onClose(){},write:async()=>{}}));};
 let n=render();n.find(x=>x.type==='Field').props.onChangeText('Draft reason');n=render();
 let dismissed=false;n.find(x=>x.type==='Sheet').props.beforeClose(()=>dismissed=true);n=render();
 assert.equal(dismissed,false);assert.ok(n.find(x=>x.type==='Button'&&x.props.label==='Keep editing'));
 n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();assert.equal(dismissed,true);
});
test('add-on editor guards unsaved inline translation when returning to Details',()=>{
 const f=fixture();let n=f.render();n.find(x=>x.type==='Tabs').props.onChange('translations');n=f.render();
 n.find(x=>x.type==='OrganizationTranslations').props.onDraftState({dirty:true,busy:false});n=f.render();
 n.find(x=>x.type==='Tabs').props.onChange('details');n=f.render();
 assert.equal(n.find(x=>x.type==='Tabs').props.value,'translations');
 n.find(x=>x.type==='Button'&&x.props.label==='Keep editing').props.onPress();n=f.render();assert.equal(n.find(x=>x.type==='Tabs').props.value,'translations');
 n.find(x=>x.type==='Tabs').props.onChange('details');n=f.render();n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();n=f.render();assert.equal(n.find(x=>x.type==='Tabs').props.value,'details');
});

test('add-on footer Cancel preserves dirty fields until explicit discard without writing',()=>{
 const f=fixture();let n=f.render();
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Name').props.required,true);
 n.find(x=>x.type==='Field'&&x.props.label==='Name').props.onChangeText('Unsaved extra');
 n=f.render();n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();n=f.render();
 assert.equal(f.isClosed(),false);assert.equal(f.calls.length,0);
 n.find(x=>x.type==='Button'&&x.props.label==='Keep editing').props.onPress();n=f.render();
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Name').props.value,'Unsaved extra');
 n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();n=f.render();
 n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress({nativeEvent:{}});
 assert.equal(f.isClosed(),true);assert.equal(f.calls.length,0);
});

test('restore defaults changes draft terms only and clears confirmation while keeping the audit reason',()=>{
 let index=0,states=[],writes=0,locked=false;
 const deps={
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({busy:locked,uncertain:false})},
 '../design/theme':{useTheme:()=>({colors:{}})},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:()=> 'draft'},
 '../lib/i18n':{useT:()=>s=>s},
 };
 const {FormSheet}=load('src/components/FormSheet.tsx',deps);
 const props={title:'Edit Extra',fields:[{key:'price',label:'Price',initial:'12'},{key:'reason',label:'Reason',initial:'Audited reason'}],permissions:['UPDATE_SERVICE'],onClose(){},write:async()=>{writes++;},resetAction:{label:'Restore inherited defaults',values:{price:''}}};
 const render=()=>{index=0;return nodes(FormSheet(props));};
 let n=render();n.find(x=>x.type==='CheckField').props.onChange(true);n=render();
 n.find(x=>x.type==='Button'&&x.props.label==='Restore inherited defaults').props.onPress();n=render();
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Price').props.value,'');
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Reason').props.value,'Audited reason');
 assert.equal(n.find(x=>x.type==='CheckField').props.value,false);assert.equal(writes,0);
 n.find(x=>x.type==='Field'&&x.props.label==='Price').props.onChangeText('9');locked=true;n=render();
 const reset=n.find(x=>x.type==='Button'&&x.props.label==='Restore inherited defaults');assert.equal(reset.props.disabled,true);reset.props.onPress();n=render();
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Price').props.value,'9');
});

test('shared email fields use an email keyboard without changing ordinary text or number inputs',()=>{
 const deps={
  'react/jsx-runtime':{jsx,jsxs:jsx},
  react:{useState:initial=>[typeof initial==='function'?initial():initial,()=>{}]},
  '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>({busy:false,uncertain:false})},
  '../design/theme':{useTheme:()=>({colors:{}})},
  '../hooks/useUnsavedChanges':{useUnsavedChanges:()=> 'draft'},
  '../lib/i18n':{useT:()=>s=>s},
 };
 const {FormSheet}=load('src/components/FormSheet.tsx',deps);
 const n=nodes(FormSheet({title:'Invite',fields:[{key:'email',label:'Email',type:'email'},{key:'message',label:'Message',multiline:true},{key:'amount',label:'Amount',type:'number'}],permissions:[],onClose(){},write:async()=>{}}));
 const email=n.find(x=>x.type==='Field'&&x.props.label==='Email').props;
 assert.equal(email.keyboardType,'email-address');assert.equal(email.autoCapitalize,'none');assert.equal(email.autoCorrect,false);
 const message=n.find(x=>x.type==='Field'&&x.props.label==='Message').props;
 assert.equal(message.keyboardType,'default');assert.equal(message.autoCapitalize,undefined);assert.equal(message.autoCorrect,undefined);assert.equal(message.multiline,true);
 assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Amount').props.keyboardType,'decimal-pad');
});

test('addon parent read failure retains draft, blocks direct submit and retries within sheet',async()=>{
 const f=fixture();let retries=0;
 f.render().find(n=>n.type==='Field'&&n.props.label==='Name').props.onChangeText('Retained extra');
 f.props.loadError='Offline';f.props.retry=()=>{retries++;f.props.loadError=undefined;};
 let tree=f.render();assert.equal(tree.find(n=>n.type==='Field'&&n.props.label==='Name').props.value,'Retained extra');assert.equal(tree.find(n=>n.type==='Field'&&n.props.label==='Name').props.editable,false);
 tree.find(n=>n.props.label==='Save add-on').props.onPress();await Promise.resolve();assert.equal(f.calls.length,0);
 tree.find(n=>n.type==='ErrorState').props.onRetry();tree=f.render();assert.equal(retries,1);assert.equal(tree.find(n=>n.type==='Field'&&n.props.label==='Name').props.editable,true);assert.equal(tree.find(n=>n.type==='Field'&&n.props.label==='Name').props.value,'Retained extra');
});
