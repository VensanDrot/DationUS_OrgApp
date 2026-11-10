import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function load(file,deps){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>k.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[k]??new Proxy({},{get:(_,key)=>key}))});return exports;}
const presentation=load('src/lib/translationPresentation.ts',{});
test('translation notices prioritize changed source, failures and stale content over pending',()=>{
 const notice=presentation.translationNotice;
 assert.equal(notice([{status:'MANUAL'},{status:'MACHINE'}]),null);
 assert.equal(notice([{status:'PENDING'}]).warning,false);
 assert.equal(notice([{status:'STALE'},{status:'PENDING'}]).title,'Translations require regeneration');
 assert.equal(notice([{status:'FAILED'},{status:'STALE'}]).title,'Some translations need attention');
 assert.equal(notice([{status:'FAILED'}],true).title,'Translations will be regenerated');
});
test('unexpected translation locale is readable instead of crashing the screen',()=>{
 assert.equal(presentation.translationLocaleLabel('fr'),'FR');
 assert.equal(presentation.translationLocaleLabel('es'),'Spanish');
});
function fixture(){
 let index=0,states=[],calls=[],queries=[],drafts=[];
 const read={isFetching:false,isError:false,error:null,refetch:()=>calls.push("refetch")};
 const action={org:{id:'org'},user:{id:'actor'},busy:false,uncertain:false,allowed:true,run:async fn=>fn(),api:{patch:async(...args)=>{calls.push(args);return {};}}};
 const item={id:'tr',entity_id:'s',entity_type:'SERVICE',entity_label:'Massage',field:'name',source_locale:'en',target_locale:'es',source_text:'Massage',translated_text:'Masaje',status:'MACHINE'};
 const deps={
 './SettingsReadContext':{useSettingsRead:()=>null},
 'react/jsx-runtime':{jsx,jsxs:jsx},
 react:{useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useCallback:fn=>fn,useEffect:fn=>fn()},
 'react-native':{Keyboard:{dismiss:()=>calls.push('dismissKeyboard')},View:'View',useWindowDimensions:()=>({width:402})},
 '../design/theme':{useTheme:()=>({colors:{}})},
 '../lib/i18n':{useT:()=>s=>s},
 '../lib/session':{errorText:(error,fallback)=>error?.message||fallback},
 '../lib/translationPresentation':presentation,
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},
 '../hooks/useUnsavedChanges':{useUnsavedChanges:v=>drafts.push(v)},
 '../lib/settings/contentTranslations':{saveContentTranslation:async(...args)=>{calls.push(args);return item;},retryContentTranslation:async(...args)=>{calls.push(args);return {queued:true};}},
 '@tanstack/react-query':{useQuery:config=>{queries.push(config);return {data:{items:[item],source_locale:'en',pagination:{total:1,total_pages:1,page_size:50}},isPending:false,...read};}},
 };
 const module=load('src/components/OrganizationTranslations.tsx',deps);
 return {module,item,action,calls,queries,drafts,read,render:(component,props)=>{index=0;return nodes(component(props));}};
}
test('inline translation cancel asks locally and keeps the draft until discard',()=>{
 const f=fixture(),props={orgId:'org',item:f.item};let n=f.render(f.module.TranslationTarget,props);
 n.find(x=>x.type==='Button'&&x.props.label==='Edit').props.onPress();n=f.render(f.module.TranslationTarget,props);
 n.find(x=>x.type==='Field').props.onChangeText('Draft wording');n=f.render(f.module.TranslationTarget,props);
 assert.equal(f.drafts.at(-1),'tr:Draft wording');
 n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();n=f.render(f.module.TranslationTarget,props);
 assert.ok(n.find(x=>x.type==='Button'&&x.props.label==='Discard changes'));
 assert.ok(f.calls.includes('dismissKeyboard'));
 n.find(x=>x.type==='Button'&&x.props.label==='Keep editing').props.onPress();n=f.render(f.module.TranslationTarget,props);
 assert.equal(n.find(x=>x.type==='Field').props.value,'Draft wording');
 n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();n=f.render(f.module.TranslationTarget,props);n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();n=f.render(f.module.TranslationTarget,props);
 assert.equal(n.some(x=>x.type==='Field'),false);assert.equal(f.calls.filter(c=>c!=='dismissKeyboard').length,0);
});
test('translation save targets the correct organization and translation, uncertain writes remain blocked',async()=>{
 const f=fixture(),props={orgId:'org',item:f.item};let n=f.render(f.module.TranslationTarget,props);
 n.find(x=>x.type==='Button'&&x.props.label==='Edit').props.onPress();n=f.render(f.module.TranslationTarget,props);n.find(x=>x.type==='Field').props.onChangeText('Updated');n=f.render(f.module.TranslationTarget,props);
 f.action.uncertain=true;n=f.render(f.module.TranslationTarget,props);assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Save manual translation').props.disabled,true);
 f.action.uncertain=false;n=f.render(f.module.TranslationTarget,props);n.find(x=>x.type==='Button'&&x.props.label==='Save manual translation').props.onPress();await Promise.resolve();await Promise.resolve();
 assert.deepEqual(f.calls[0],['org','tr','Updated']);
});
test('translation filter changes confirm drafts and manual-only view disables regenerate all',()=>{
 const f=fixture(),props={orgId:'org',entityType:'SERVICE',entityId:'s'};let n=f.render(f.module.OrganizationTranslations,props);
 const card=n.find(x=>typeof x.type==='function'&&x.type.name==='TranslationCard');card.props.reportDraft('tr',{dirty:true,busy:false});n=f.render(f.module.OrganizationTranslations,props);
 n.find(x=>x.type==='OptionPicker'&&x.props.label==='Status').props.onChange('MANUAL');n=f.render(f.module.OrganizationTranslations,props);
 assert.equal(n.find(x=>x.type==='OptionPicker'&&x.props.label==='Status').props.value,'');
 n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();n=f.render(f.module.OrganizationTranslations,props);
 assert.equal(n.find(x=>x.type==='OptionPicker'&&x.props.label==='Status').props.value,'MANUAL');
 assert.equal(n.find(x=>x.type==='Button'&&x.props.label==='Regenerate all').props.disabled,true);
 assert.equal(f.queries.at(-1).queryKey[3],'actor');
});
test('nested translation sheet tracks child drafts and confirms before closing',()=>{
 const f=fixture();let closed=false;const props={orgId:'org',entityId:'addon',onClose:()=>closed=true};let n=f.render(f.module.TranslationSheet,props);
 const panel=n.find(x=>x.type===f.module.OrganizationTranslations);assert.equal(panel.props.entityType,'SERVICE_ADDON');assert.equal(panel.props.entityId,'addon');panel.props.onDraftState({dirty:true,busy:false});n=f.render(f.module.TranslationSheet,props);
 n.find(x=>x.type==='Sheet').props.beforeClose(()=>closed=true);n=f.render(f.module.TranslationSheet,props);assert.equal(closed,false);
 n.find(x=>x.type==='Button'&&x.props.label==='Discard changes').props.onPress();assert.equal(closed,true);
});
test('translation query and controls are unavailable for the wrong workspace or revoked permission',()=>{
 const f=fixture();f.action.allowed=false;assert.equal(f.render(f.module.OrganizationTranslations,{orgId:'org'}).length,0);assert.equal(f.queries.at(-1).enabled,false);
 f.action.allowed=true;assert.equal(f.render(f.module.OrganizationTranslations,{orgId:'other'}).length,0);assert.equal(f.queries.at(-1).enabled,false);
});

test('source language selection requires explicit confirmation and Cancel does not write',async()=>{
 const f=fixture(),props={orgId:'org'};let n=f.render(f.module.OrganizationTranslations,props);
 n.find(x=>x.type==='OptionPicker'&&x.props.label==='Primary content language').props.onChange('es');n=f.render(f.module.OrganizationTranslations,props);assert.equal(f.calls.filter(c=>c!=='dismissKeyboard').length,0);
 n.find(x=>x.type==='Button'&&x.props.label==='Cancel').props.onPress();n=f.render(f.module.OrganizationTranslations,props);assert.equal(n.some(x=>x.type==='Button'&&x.props.label==='Change language and regenerate'),false);
 n.find(x=>x.type==='OptionPicker'&&x.props.label==='Primary content language').props.onChange('ru');n=f.render(f.module.OrganizationTranslations,props);
 n.find(x=>x.type==='Button'&&x.props.label==='Change language and regenerate').props.onPress();await Promise.resolve();await Promise.resolve();
 assert.equal(f.calls[0][0],'/orgs/org/settings');assert.equal(f.calls[0][1].language,'ru');
});

test('outdated translation has one warning and compact regeneration stays accessible',()=>{
 const f=fixture();f.item.status='STALE';
 const props={orgId:'org',item:f.item};let n=f.render(f.module.TranslationTarget,props);
 const warning='The original content changed after this translation was created. A fresh translation is queued; the previous wording below is not shown to customers.';
 assert.equal(n.filter(x=>x.props.children===warning).length,1);
 const regenerate=n.find(x=>x.type==='Button'&&x.props.accessibilityLabel==='Regenerate');
 assert.equal(regenerate.props.label,'');assert.equal(regenerate.props.disabled,false);
 n.find(x=>x.type==='Button'&&x.props.label==='Edit').props.onPress();n=f.render(f.module.TranslationTarget,props);
 assert.equal(n.find(x=>x.type==='Button'&&x.props.accessibilityLabel==='Regenerate').props.disabled,true);
 assert.equal(n.find(x=>x.type==='Field').props.label,'Translation');
 assert.equal(n.find(x=>x.type==='Field').props.hideLabel,true);
 assert.equal(f.calls.filter(c=>c!=='dismissKeyboard').length,0);
});
test('activation choices preserve safe default and block disabled destructive selection',()=>{
 const component=load('src/components/ServiceActivationChoices.tsx',{
 './SettingsReadContext':{useSettingsRead:()=>null},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable',Animated:{View:'AnimatedView'}},
 '../design/theme':{useTheme:()=>({colors:{}})},'../lib/i18n':{useT:()=>s=>s},
 '../lib/session':{errorText:(error,fallback)=>error?.message||fallback},
 '../design/motion':{usePressMotion:()=>({style:{}})},
 }).ServiceActivationChoices;
 const render=props=>{const tree=nodes(component(props));return [...tree,...tree.filter(x=>typeof x.type==='function').flatMap(x=>nodes(x.type(x.props)))];};
 let selected='RESTORE';const props={value:selected,onChange:v=>selected=v,disabled:true,branch:true};
 let n=render(props),radios=n.filter(x=>x.props.accessibilityRole==='radio');
 assert.equal(radios.length,2);assert.equal(radios[0].props.accessibilityState.checked,true);
 radios[1].props.onPress();assert.equal(selected,'RESTORE');
 n=render({...props,disabled:false});n.find(x=>x.props.accessibilityLabel==='Start fresh').props.onPress();
 assert.equal(selected,'START_FRESH');n=render({...props,value:selected,disabled:false});
 assert.equal(n.filter(x=>x.props.accessibilityRole==='alert').length,1);
 assert.ok(n.some(x=>x.props.accessibilityHint==="Clear this branch's worker assignments, price overrides, and service overrides."));
});
test('outgoing translation page cannot begin a draft while replacement loads',()=>{
 const f=fixture(),props={orgId:'org',item:f.item,pagePending:true};
 let n=f.render(f.module.TranslationTarget,props);
 const edit=n.find(x=>x.type==='Button'&&x.props.label==='Edit');
 assert.equal(edit.props.disabled,true);edit.props.onPress();
 n=f.render(f.module.TranslationTarget,props);assert.equal(n.some(x=>x.type==='Field'),false);
 assert.equal(n.find(x=>x.type==='Button'&&x.props.accessibilityLabel==='Regenerate').props.disabled,true);
 n=f.render(f.module.TranslationTarget,{...props,pagePending:false});
 n.find(x=>x.type==='Button'&&x.props.label==='Edit').props.onPress();
 n=f.render(f.module.TranslationTarget,{...props,pagePending:false});assert.equal(n.find(x=>x.type==='Field').props.editable,true);
});

test('cached translation read failure retains editor identity and exposes retry',()=>{
 const f=fixture(),props={orgId:'org'};
 const before=f.render(f.module.OrganizationTranslations,props);
 const card=before.find(n=>typeof n.type==='function'&&n.type.name==='TranslationCard');
 assert.ok(card);
 f.read.isError=true;f.read.error=new Error('read failed');
 const after=f.render(f.module.OrganizationTranslations,props);
 const retained=after.find(n=>n.type===card.type);assert.ok(retained);
 assert.equal(retained.props.key,card.props.key);
 assert.equal(retained.props.items[0],f.item);
 after.find(n=>n.type==='ErrorState').props.onRetry();assert.ok(f.calls.includes('refetch'));
});

test('parent read gate reaches translation draft lock without replacing keyed cards',()=>{
 const f=fixture(),props={orgId:'org',entityType:'BRANCH',entityId:'b'};const before=f.render(f.module.OrganizationTranslations,props).find(n=>typeof n.type==='function'&&n.type.name==='TranslationCard');
 props.readOnly=true;const tree=f.render(f.module.OrganizationTranslations,props),after=tree.find(n=>typeof n.type==='function'&&n.type.name==='TranslationCard');assert.equal(after.type,before.type);assert.equal(after.props.pagePending,true);assert.equal(tree.find(n=>n.props.label==='Regenerate all').props.disabled,true);tree.find(n=>n.props.label==='Regenerate all').props.onPress();assert.equal(f.calls.length,0);
 props.readOnly=false;assert.equal(f.render(f.module.OrganizationTranslations,props).find(n=>typeof n.type==='function'&&n.type.name==='TranslationCard').props.pagePending,false);
});
