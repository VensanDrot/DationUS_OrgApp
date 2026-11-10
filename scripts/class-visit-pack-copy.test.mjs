import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('src/components/ClassManagement.tsx','utf8');
const expression=source.match(/t\((s\.series\?\.billing_mode === "COURSE" \? "Enroll and activate[^\n]+?)\)\}<\/Label>/)?.[1];
assert.ok(expression,'reservation empty-state expression');
for(const [mode,word]of[['COURSE','course'],['MEMBERSHIP','membership'],['VISIT_PACK','visit pack']])test(`${mode} empty guidance names its own program type`,()=>{
 const message=vm.runInNewContext(expression,{s:{series:{billing_mode:mode}}});assert.ok(message.includes(`this ${word} before`));
 for(const locale of['en','es','ru'])assert.ok(JSON.parse(readFileSync(`src/locales/${locale}.json`))[message]);
});
