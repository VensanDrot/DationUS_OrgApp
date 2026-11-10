import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(file,deps={}){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,Intl,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return exports;}
const history=load('src/lib/roleHistory.ts');
const event=(id,patch={})=>({id,batch_id:null,kind:'PERMISSION',action:'ADDED',permission:'VIEW_BOOKINGS',old_name:null,new_name:null,old_description:null,new_description:null,reason:'Update access',changed_at:'2026-10-12T12:00:00.000Z',actor:{id:'a',name:'Ada User',email:'ada@example.test'},...patch});
const t=(s,values={})=>s.replace(/{{(.*?)}}/g,(_,key)=>values[key]);
test('role history groups explicit batches and legacy subsecond changes without mutating input',()=>{
 const input=[event('old',{changed_at:'2026-10-11T12:00:00Z'}),event('one',{batch_id:'batch'}),event('two',{batch_id:'batch',changed_at:'2026-10-12T12:00:00.100Z'})];
 const result=history.roleAuditBatches(input);assert.equal(result.length,2);assert.equal(result[0].id,'batch');assert.equal(result[0].events.length,2);assert.equal(input[0].id,'old');
 assert.equal(history.roleAuditBatches([event('a'),event('b',{changed_at:'2026-10-12T12:00:00.400Z'})]).length,1);
 for(const patch of [{reason:'Other'},{actor:{id:'b'}},{changed_at:'2026-10-12T12:00:01Z'}])assert.equal(history.roleAuditBatches([event('a'),event('b',patch)]).length,2);
});
test('role audit category matches meaningful changes and lifecycle takes priority',()=>{
 const batch=events=>history.roleAuditBatches(events)[0];
 assert.equal(history.roleAuditCategory(batch([event('a',{kind:'ROLE',action:'UPDATED'})])),'PERMISSIONS');
 const updated=event('a',{kind:'ROLE',action:'UPDATED',old_name:'ORG_OLD',new_name:'ORG_NEW',old_description:null,new_description:'Helpful'});
 const details=batch([updated]);assert.equal(history.roleAuditCategory(details),'DETAILS');
 assert.deepEqual([...history.roleAuditDetails(details,t)],['Name: Old to New','Description: Empty to Helpful']);
 assert.equal(history.roleAuditCategory(batch([event('a',{kind:'ROLE',action:'REACTIVATED'})])),'LIFECYCLE');
});
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('role audit displays grouped chips, actor and missing reason, with trimmed filtering',()=>{
 let values=[],index=0;
 const {RoleHistory}=load('src/components/RoleControls.tsx',{
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;values[i]??=v;return[values[i],v=>values[i]=v];}},
 '../design/theme':{useTheme:()=>({colors:{}})},'../lib/i18n':{useT:()=>t},'../lib/roleHistory':history,'../lib/preferences':{usePreferences:f=>f({locale:'ru'})}
 });
 const events=[event('a',{batch_id:'group',reason:null}),event('b',{batch_id:'group',reason:null,action:'REMOVED',permission:'CREATE_BOOKING'})];
 const render=()=>{index=0;return nodes(RoleHistory({events}));};
 let n=render();assert.ok(n.some(x=>x.props.children===new Date(events[0].changed_at).toLocaleDateString('ru',{month:'short',day:'numeric',year:'numeric'})));assert.ok(n.some(x=>x.props.children===new Date(events[0].changed_at).toLocaleTimeString('ru',{hour:'numeric',minute:'2-digit',second:'2-digit'})));n[0].props.onLayout({nativeEvent:{layout:{width:1100}}});n=render();assert.ok(n.some(x=>x.props.children==='When'));assert.ok(n.some(x=>x.props.children==='Changed by'));n[0].props.onLayout({nativeEvent:{layout:{width:402}}});n=render();assert.equal(n.some(x=>x.props.children==='When'),false);assert.ok(n.some(x=>x.props.children==='1 audit batch'));assert.ok(n.some(x=>x.props.children==='No reason recorded'));assert.ok(n.some(x=>x.props.children==='ada@example.test'));
 n.find(x=>x.type==='Field').props.onChangeText('  ada  ');n=render();assert.ok(n.some(x=>x.props.children==='Ada User'));
 n.find(x=>x.type==='OptionPicker').props.onChange('LIFECYCLE');n=render();assert.ok(n.some(x=>x.props.children==='No audit batches match'));
});
test('collapsible content remains mounted through exit but hidden from input and accessibility',()=>{
 let state=[],index=0,effects=[],timings=[];
 class Value {constructor(v){this.value=v;}interpolate(config){return config;}}
 const {CollapsibleContent}=load('src/components/CollapsibleContent.tsx',{
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;if(!(i in state))state[i]=typeof v==='function'?v():v;return[state[i],v=>state[i]=v];},useEffect:fn=>effects.push(fn)},
 'react-native':{View:'View',Animated:{View:'AnimatedView',Value,timing:(_,config)=>{timings.push(config);return{start(){},stop(){}};}},Easing:{out:x=>x,cubic:'cubic'}},
 '../design/motion':{useReducedMotion:()=>true,motion:{page:180}}
 });
 const render=open=>{index=0;return CollapsibleContent({open,children:'Retained fields'});};
 let tree=render(true);tree.props.children.props.onLayout({nativeEvent:{layout:{height:150}}});tree=render(false);
 assert.equal(tree.props.pointerEvents,'none');assert.equal(tree.props.accessibilityElementsHidden,true);assert.equal(tree.props.children.props.children,'Retained fields');
 effects.at(-1)();assert.equal(timings.at(-1).duration,0);assert.equal(timings.at(-1).toValue,0);
 tree=render(true);assert.equal(tree.props.accessibilityElementsHidden,false);assert.equal(tree.props.pointerEvents,'auto');
});

test('lazy collapsible does not mount untouched detail queries and retains visited content during exit',()=>{
 let state=[],index=0;
 class Value {interpolate(config){return config;}}
 const {CollapsibleContent}=load('src/components/CollapsibleContent.tsx',{
 'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;if(!(i in state))state[i]=typeof v==='function'?v():v;return[state[i],v=>state[i]=typeof v==='function'?v(state[i]):v];},useEffect(){}},
 'react-native':{View:'View',Animated:{View:'AnimatedView',Value,timing:()=>({start(){},stop(){}})},Easing:{out:x=>x,cubic:'cubic'}},
 '../design/motion':{useReducedMotion:()=>false,motion:{page:180}}
 });
 const render=open=>{index=0;return CollapsibleContent({open,lazy:true,children:'Worker details'});};
 assert.equal(render(false),null);
 assert.equal(render(true).props.children.props.children,'Worker details');
 const closing=render(false);assert.equal(closing.props.children.props.children,'Worker details');assert.equal(closing.props.pointerEvents,'none');assert.equal(closing.props.accessibilityElementsHidden,true);
});
