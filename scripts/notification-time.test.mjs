import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(relativeTimeFormat){
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/notificationText.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Intl:{DateTimeFormat:Intl.DateTimeFormat,RelativeTimeFormat:relativeTimeFormat},require:key=>key==='./i18n'?{translate:()=> 'just now'}:require(key)});return exports.notificationTime;
}
const now=Date.parse('2026-11-08T12:00:00Z');
test('native timestamps work without Intl.RelativeTimeFormat in every supported language',()=>{
 const time=load(undefined),hour='2026-11-08T11:00:00Z';
 assert.equal(time(hour,'en',now),'1 hour ago');assert.equal(time(hour,'es',now),'hace 1 hora');assert.equal(time(hour,'ru',now),'1 час назад');
 assert.equal(time('2026-11-08T11:58:00Z','en',now),'2 minutes ago');
 assert.equal(time('2026-11-06T12:00:00Z','ru',now),'2 дня назад');
 assert.equal(time('bad','en',now),'');assert.equal(time('2026-11-08T11:59:59Z','en',now),'just now');
 assert.ok(time('2026-10-01T00:00:00Z','es',now));
});
test('available relative formatter retains native relative labels',()=>{
 const time=load(Intl.RelativeTimeFormat);assert.equal(time('2026-11-07T12:00:00Z','en',now),'yesterday');
});
