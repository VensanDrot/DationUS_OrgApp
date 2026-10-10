import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports={};
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/addonTerms.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports});
const {addonTerms}=exports;
const base={is_active:true,duration_minutes:15,price_cents:1200};
const branch={id:'bs',branch_id:'b'};
const worker={id:'ws',worker_id:'w',branch_id:'b'};
const branchOverride={branch_service_id:'bs',branch_service:{branch_id:'b'},is_available:false,duration_override_minutes:0,price_override_cents:0};
const workerOverride={service_worker_id:'ws',service_worker:{worker_id:'w',branch_id:'b'},is_available:true,duration_override_minutes:5,price_override_cents:300};
test('worker overrides cannot enable a branch-disabled add-on, and zero-valued inheritance survives',()=>{
 const addon={...base,branch_overrides:[branchOverride],worker_overrides:[workerOverride]};
 const t=addonTerms(addon,undefined,worker);
 assert.equal(t.available,false);assert.equal(t.inheritedAvailable,false);
 assert.equal(t.inheritedDuration,0);assert.equal(t.inheritedPrice,0);
 assert.equal(t.duration,5);assert.equal(t.price,300);
});
test('branch override cannot enable an inactive service default',()=>{
 const t=addonTerms({...base,is_active:false,branch_overrides:[{...branchOverride,is_available:true}]},branch);
 assert.equal(t.available,false);assert.equal(t.customized,true);
});
test('worker settings are isolated by their branch assignment',()=>{
 const other={...worker, id:'other',branch_id:'elsewhere'};
 const t=addonTerms({...base,branch_overrides:[branchOverride],worker_overrides:[workerOverride]},undefined,other);
 assert.equal(t.current,undefined);assert.equal(t.price,1200);assert.equal(t.available,true);
});
test('null overrides inherit and do not present a custom setting',()=>{
 const t=addonTerms({...base,branch_overrides:[{...branchOverride,is_available:null,duration_override_minutes:null,price_override_cents:null}]},branch);
 assert.equal(t.customized,false);assert.equal(t.price,1200);assert.equal(t.duration,15);assert.equal(t.available,true);
});
