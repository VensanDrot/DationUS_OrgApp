import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const deferred = () => { let resolve; const promise = new Promise(r => resolve = r); return {promise, resolve}; };
const flush = () => new Promise(r => setImmediate(r));
function fixture() {
  const session = {user:{id:'alice'}};
  const org = {organization:{id:'org',role:{name:'ORG_OWNER'},effective_permissions:['VIEW_BOOKINGS'],branch_scope:null},mode:'management'};
  const available = deferred(), loaded = deferred();
  const events = [], effects = [];
  let focusEffect, blur;
  let cleanups = [];
  const jsx = (type, props) => ({type,props});
  const deps = {
    'react/jsx-runtime':{jsx,jsxs:jsx},
    react:{useState:v=>[v,v=>events.push(['state',v])],useRef:v=>({current:v}),useEffect:fn=>effects.push(fn),useCallback:fn=>fn},
    'react-native':{Platform:{OS:'ios'}},
    'expo-router':{useFocusEffect:fn=>focusEffect=fn},
    '../design/theme':{useTheme:()=>({colors:{text:'#000'}})},
    '../lib/i18n':{useT:()=>v=>v},
    '../lib/session':{useSession:Object.assign(f=>f(session),{getState:()=>session}),errorText:e=>e.message},
    '../lib/organizations':{useOrganization:Object.assign(f=>f(org),{getState:()=>org})},
    'expo-crypto':{randomUUID:()=> 'unique'},
    'expo-file-system':{Paths:{cache:'cache'},File:class {uri='cache/test.csv';exists=false;create(){this.exists=true;events.push(['create']);}write(csv){events.push(['write',csv]);}delete(){this.exists=false;events.push(['delete']);}}},
    'expo-sharing':{isAvailableAsync:()=>{events.push(['availability']);return available.promise;},shareAsync:async()=>events.push(['share'])},
  };
  const exports={};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/components/CsvExport.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,p)=>p})});
  const tree=exports.CsvExport({name:'bookings',load:()=>{events.push(['load']);return loaded.promise;}});
  cleanups=effects.map(fn=>fn());blur=focusEffect();
  return {session,org,events,available,loaded,press:tree.props.children[0].props.onPress,blur:()=>blur(),refocus:()=>blur=focusEffect(),unmount:()=>{blur();cleanups.forEach(fn=>fn?.());}};
}
test('CSV never writes or shares after account, workspace, mode or access changes during native availability check',async()=>{
  for(const change of [f=>f.session.user=null,f=>f.session.user={id:'bob'},f=>f.org.organization={...f.org.organization,id:'other'},f=>f.org.mode='worker',f=>f.org.organization={...f.org.organization,branch_scope:['limited']},f=>f.org.organization={...f.org.organization,effective_permissions:[]}]) {
    const f=fixture();f.press();f.loaded.resolve('private,csv');await flush();
    assert.ok(f.events.some(e=>e[0]==='availability'));
    change(f);f.available.resolve(true);await flush();
    assert.equal(f.events.filter(e=>['create','write','share'].includes(e[0])).length,0);
  }
});
test('CSV stops when its page unmounts before load or sharing availability completes',async()=>{
  for(const stage of ['load','availability']){
    const f=fixture();f.press();
    if(stage==='availability'){f.loaded.resolve('private,csv');await flush();}
    f.unmount();const stateCount=f.events.filter(e=>e[0]==='state').length;
    f.loaded.resolve('private,csv');f.available.resolve(true);await flush();
    assert.equal(f.events.filter(e=>['create','write','share'].includes(e[0])).length,0);
    assert.equal(f.events.filter(e=>e[0]==='state').length,stateCount);
  }
});
test('current CSV export is single flight, writes BOM and removes its temporary file after sharing',async()=>{
  const f=fixture();f.press();f.press();f.loaded.resolve('private,csv');f.available.resolve(true);await flush();
  assert.deepEqual(f.events.filter(e=>['load','create','write','share','delete'].includes(e[0])),[['load'],['create'],['write','\uFEFFprivate,csv'],['share'],['delete']]);
});

test('leaving and returning to a mounted screen does not resume its old CSV export',async()=>{
  const f=fixture();f.press();f.loaded.resolve('private,csv');await flush();
  f.blur();f.refocus();f.available.resolve(true);await flush();
  assert.equal(f.events.filter(e=>['create','write','share'].includes(e[0])).length,0);
});
