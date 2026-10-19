import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {create} from 'zustand';
const source=ts.transpileModule(readFileSync('src/lib/preferences.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function load({raw=null,read,write,platform='ios'}={}) {
 const writes=[];const exports={};
 const deps={zustand:{create},'expo-localization':{getLocales:()=>[{languageCode:'en'}]},'react-native':{Platform:{OS:platform}},
 'expo-secure-store':{getItemAsync:read??(async()=>raw),setItemAsync:write??(async(k,v)=>writes.push(JSON.parse(v))),WHEN_UNLOCKED_THIS_DEVICE_ONLY:1}};
 vm.runInNewContext(source,{exports,require:k=>deps[k],localStorage:{getItem:()=>raw,setItem:(k,v)=>writes.push(JSON.parse(v))}});
 return {...exports,writes};
}
test('native display preferences restore validated language/theme and persist changes',async()=>{
 const f=load({raw:JSON.stringify({locale:'es',mode:'dark'})});await f.preferencesReady;
 assert.equal(f.usePreferences.getState().locale,'es');assert.equal(f.usePreferences.getState().mode,'dark');
 f.usePreferences.getState().setMode('light');await flush();
 assert.deepEqual(f.writes.at(-1),{locale:'es',mode:'light'});
});
test('late hydration preserves a newer choice without erasing the other saved preference',async()=>{
 let resolve;const f=load({read:()=>new Promise(r=>resolve=r)});
 f.usePreferences.getState().setLocale('ru');resolve(JSON.stringify({locale:'es',mode:'dark'}));
 await f.preferencesReady;await flush();
 assert.equal(f.usePreferences.getState().locale,'ru');assert.equal(f.usePreferences.getState().mode,'dark');
 assert.deepEqual(f.writes.at(-1),{locale:'ru',mode:'dark'});
});
test('malformed values and unavailable storage preserve safe defaults and usable settings',async()=>{
 for(const raw of ['broken',JSON.stringify({locale:'xx',mode:'unknown'}),'null']){
  const f=load({raw});await f.preferencesReady;assert.equal(f.usePreferences.getState().locale,'en');assert.equal(f.usePreferences.getState().mode,'system');
 }
 const f=load({read:async()=>{throw Error('unavailable');},write:async()=>{throw Error('unavailable');}});await f.preferencesReady;
 f.usePreferences.getState().setLocale('es');await flush();assert.equal(f.usePreferences.getState().locale,'es');
});
test('web preview persists through browser storage without native calls',async()=>{
 const f=load({platform:'web',raw:JSON.stringify({locale:'ru',mode:'light'})});await f.preferencesReady;
 f.usePreferences.getState().setLocale('en');await flush();assert.deepEqual(f.writes.at(-1),{locale:'en',mode:'light'});
});
