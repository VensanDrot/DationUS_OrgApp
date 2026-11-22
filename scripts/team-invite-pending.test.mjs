import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function fixture(selectStaff=true){
 let i=0,options,writes=0;const state=[],submitting={current:false};
 const roles={data:[{id:'role',name:'ADMIN'}],isPending:false,error:null};
 const save={isPending:false,isSuccess:false,mutate(){writes++;}};
 const deps={react:{useRef:()=>submitting,useState:v=>{const k=i++;if(!(k in state))state[k]=v;return[state[k],x=>state[k]=x];}},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',useWindowDimensions:()=>({width:390})},
 '@tanstack/react-query':{useQuery:()=>roles,useQueryClient:()=>({}),useMutation:o=>{options=o;return save;}},
 '../../design/theme':{useTheme:()=>({colors:{danger:'danger-tone'}})},'../../lib/session':{errorText:e=>e.message},'../../lib/i18n':{useT:()=>s=>s},'../../lib/organizations':{useOrganization:f=>f({organization:{id:'org'}}),permits:()=>true},
 '../../lib/team/model':{assignableRoles:r=>r,humanizeRole:s=>s,needsBranch:()=>false},'../../hooks/useUnsavedChanges':{useUnsavedChanges(){}}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/team/invite.tsx','utf8')+'\nexports.Content=Content;',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const render=()=>{i=0;return nodes(exports.Content());};
 for(const label of ['Email address','First name','Last name'])render().find(n=>n.type==='Field'&&n.props.label===label).props.onChangeText('QA');
 if(selectStaff){render().find(n=>n.type==='ToggleField'&&n.props.label==='Staff — administration access').props.onChange(true);render().find(n=>n.type==='OptionPicker'&&n.props.label==='Role').props.onChange('role');}
 return {roles,save,render,button:()=>render().find(n=>n.props.label==='Send invitation'),get writes(){return writes;},settle:()=>options.onSettled()};
}
test('native invitation blocks repeated taps before pending rerender and permits a settled retry',()=>{
 const f=fixture(),submit=f.button().props.onPress;submit();submit();assert.equal(f.writes,1);
 f.settle();f.button().props.onPress();assert.equal(f.writes,2);
});
test('native invitation never submits cached staff role while lookup fails or is loading',()=>{
 const f=fixture();f.roles.error=Error('Offline');assert.equal(f.button().props.disabled,true);f.button().props.onPress();assert.equal(f.writes,0);
 f.roles.error=null;f.roles.isPending=true;f.button().props.onPress();assert.equal(f.writes,0);
 f.roles.isPending=false;f.button().props.onPress();assert.equal(f.writes,1);
});
test('native invitation ignores stale submit handlers after pending or success',()=>{
 const f=fixture();f.save.isPending=true;f.button().props.onPress();assert.equal(f.writes,0);
 f.save.isPending=false;const submit=f.button().props.onPress;f.save.isSuccess=true;submit();assert.equal(f.writes,0);
});

test('native invitation field groups contain only elements, not raw text children',()=>{
 const f=fixture();
 for(const group of f.render().filter(n=>n.type==='ResponsiveFields')) {
  const children=Array.isArray(group.props.children)?group.props.children:[group.props.children];
  assert.equal(children.some(c=>typeof c==='string'||typeof c==='number'),false);
 }
});

test('new invitation validation takes priority over a previous failed request',()=>{
 const f=fixture();
 f.save.error=Error('Earlier request failed');
 f.render().find(n=>n.type==='Field'&&n.props.label==='Email address').props.onChangeText('');
 f.button().props.onPress();
 const alert=f.render().find(n=>n.props.accessibilityRole==='alert');
 assert.equal(alert.props.children,'Email, first name, and last name are required.');
 assert.equal(alert.props.style?.color,'danger-tone');
 assert.equal(f.writes,0);
});

test('native invite starts with neither access type selected',()=>{const f=fixture(false);const choices=f.render().filter(n=>n.type==='ToggleField');assert.ok(choices.length>=2);assert.ok(choices.every(n=>n.props.value===false));assert.equal(f.button().props.disabled,true);f.button().props.onPress();assert.equal(f.writes,0);});