import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const source=ts.transpileModule(readFileSync("src/lib/biometricOfferPreference.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
function fixture(values=new Map()) {
 const exports={}; const store={WHEN_UNLOCKED_THIS_DEVICE_ONLY:"device",getItemAsync:async k=>values.get(k),setItemAsync:async(k,v)=>values.set(k,v),deleteItemAsync:async k=>values.delete(k)};
 vm.runInNewContext(source,{exports,require:()=>store});return {exports,store,values};
}
test("decline persists across app instances, is account scoped and expires at 30 days",async()=>{
 const now=1000000000000, duration=30*86400000, first=fixture();
 await first.exports.snoozeBiometricOffer("user-1",now);
 const next=fixture(first.values);
 assert.equal(await next.exports.isBiometricOfferSnoozed("user-1",now+duration-1),true);
 assert.equal(await next.exports.isBiometricOfferSnoozed("user-2",now),false);
 assert.equal(await next.exports.isBiometricOfferSnoozed("user-1",now+duration),false);
 assert.equal(await next.exports.isBiometricOfferSnoozed("user-1",now+duration+1),false);
 await next.exports.clearBiometricOfferSnooze("user-1");
 assert.equal(await first.exports.isBiometricOfferSnoozed("user-1",now),false);
});
test("bad timestamps and storage read failures never block login or indefinitely hide the offer",async()=>{
 const f=fixture(), now=1000000000000;
 for(const raw of ["garbage","Infinity","-1","0",String(now+31*86400000)]){
  f.values.set("dation.biometric-offer.v1.user-1",raw);
  assert.equal(await f.exports.isBiometricOfferSnoozed("user-1",now),false);
 }
 f.store.getItemAsync=async()=>{throw Error("locked");};
 assert.equal(await f.exports.isBiometricOfferSnoozed("user-1",now),false);
});
