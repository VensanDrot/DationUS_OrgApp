import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
test('invitation templates interpolate names branches and expiry in every language',()=>{
 const source=readFileSync('src/app/invite/[token].tsx','utf8');
 const keys=[...source.matchAll(/t\("([^"\n]*\{[^"\n]*)"/g)].map(m=>m[1]);
 assert.equal(keys.length,5);
 keys.push('{{count}} active', 'Effective {{date}} · Version {{version}}');
 const values={inviter:'Alex',organization:'Luxe',branches:'SoHo',name:'Alex',date:'22/10/2026',count:7,version:'2026-10'};
 for(const locale of ['en','es','ru']){
  const exports={};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/i18n.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{
   exports,require:(id)=>id==='react'?{useCallback:fn=>fn}:id==='./preferences'?{usePreferences:select=>select({locale})}:JSON.parse(readFileSync('src/'+id.replace('../',''),'utf8')),
  });
  const t=exports.useT();
  for(const key of keys){
   const text=t(key,values);
   assert.ok(!/[{}]/.test(text),`${locale}: ${text}`);
   for(const match of key.matchAll(/\{\{(\w+)\}\}/g))assert.ok(text.includes(String(values[match[1]])));
  }
 }
});
