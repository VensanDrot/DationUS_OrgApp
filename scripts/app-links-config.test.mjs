import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
function config(origin) {
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('app.config.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,URL,process:{env:{EXPO_PUBLIC_APP_LINK_ORIGIN:origin}}});
 return exports.default({config:{name:'Dation',slug:'dation',ios:{bundleIdentifier:'com.dationus.orgapp'},android:{package:'com.dationus.orgapp'}}});
}
test('verified links are opt-in, HTTPS-only and limited to supported app routes',()=>{
 assert.equal(config(undefined).ios.associatedDomains,undefined);
 for(const origin of ['http://example.com','https://user:pass@example.com','https://example.com/path','https://example.com?x=1','https://localhost','https://127.0.0.1']) assert.throws(()=>config(origin));
 const value=config('https://org.example.com');assert.equal(value.ios.associatedDomains[0],'applinks:org.example.com');
 assert.equal(value.android.intentFilters[0].autoVerify,true);
 assert.ok(value.android.intentFilters[0].data.some(d=>d.path==='/bookings'));
 assert.ok(!value.android.intentFilters[0].data.some(d=>d.pathPrefix==='/customer-invite/'));
 assert.ok(!value.android.intentFilters[0].data.some(d=>d.pathPrefix==='/pay/'));
});
