import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports={};vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/organizations.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:()=>({create:()=>()=>{}})});
test("unchanged access preserves references, while scope, permission and membership changes propagate",()=>{
 const previous=[{id:"one",permissions:["VIEW_BOOKINGS"],branch_scope:["a"]}];
 assert.equal(exports.reconcileAccess(previous,JSON.parse(JSON.stringify(previous))),previous);
 for(const update of [{...previous[0],permissions:[]},{...previous[0],branch_scope:["b"]}]){const next=exports.reconcileAccess(previous,[update]);assert.notEqual(next,previous);assert.equal(next[0],update);}
 assert.equal(exports.reconcileAccess(previous,[]).length,0);
});
