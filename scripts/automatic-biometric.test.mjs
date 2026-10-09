import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function fixture(initial='active') {
 let focused=true,pending=true,ready=true,appState=initial,listener,slots=[],cursor=0,effects=[],unlocks=0,claims=0,interrupted=false;
 const deps={
  react:{useState:(value)=>{const i=cursor++;if(!(i in slots))slots[i]=value;return [slots[i],next=>slots[i]=next];},useEffect:fn=>effects.push(fn)},
  'react-native':{AppState:{get currentState(){return appState;},addEventListener:(_,fn)=>{listener=fn;return {remove(){}};}}},
  'expo-router/react-navigation':{useIsFocused:()=>focused},
  '../lib/session':{useSession:select=>select({ready,biometricAutoPrompt:pending}),takeAutomaticBiometricSignIn:()=>{if(!pending)return false;claims++;pending=false;return true;}}
 };
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/hooks/useAutomaticBiometricSignIn.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:n=>deps[n]});
 return {
  render(){cursor=0;effects=[];exports.useAutomaticBiometricSignIn(async()=>{unlocks++;},interrupted);for(const effect of effects)effect();},
  focus:value=>focused=value,ready:value=>ready=value,interrupt:value=>interrupted=value,
  activity:value=>{appState=value;listener?.(value);},
  remount(){slots=[];},unlocks:()=>unlocks,claims:()=>claims,
 };
}
test('automatic unlock waits for a ready, focused, active login screen',()=>{
 const f=fixture('background');f.ready(false);f.focus(false);f.render();assert.equal(f.unlocks(),0);
 f.ready(true);f.render();assert.equal(f.unlocks(),0);f.activity('active');f.render();assert.equal(f.unlocks(),0);
 f.focus(true);f.render();assert.equal(f.unlocks(),1);
});
test('OS prompt activity events, rerenders and route remounts cannot trigger a second automatic attempt',()=>{
 const f=fixture();f.render();assert.equal(f.unlocks(),1);
 for(const state of ['inactive','active','background','active']){f.activity(state);f.render();}
 f.remount();f.render();assert.equal(f.unlocks(),1);assert.equal(f.claims(),1);
});
test('typing or an in-progress manual sign-in consumes the delayed attempt without interrupting the user',()=>{
 const f=fixture();f.interrupt(true);f.render();assert.equal(f.unlocks(),0);assert.equal(f.claims(),1);
 f.interrupt(false);f.render();assert.equal(f.unlocks(),0);
});
