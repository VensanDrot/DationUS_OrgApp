import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/refundValidation.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {exports});
const check = exports.refundValidation;
test('refund cannot consume tip balance as service principal', () => {
 assert.equal(check(2390, 0, 2390, 300).limit, 2090);
 assert.equal(check(2390, 300, 2390, 300), null);
 assert.equal(check(2090, 0, 2390, 300), null);
});
test('tip-only and partial refunds respect both remaining pools', () => {
 assert.equal(check(300, 300, 2390, 300), null);
 assert.equal(check(500, 100, 2390, 300), null);
 assert.equal(check(301, 301, 2390, 300).limit, 300);
 assert.equal(check(2400, 300, 2390, 300).limit, 2390);
 assert.equal(check(200, 300, 2390, 300).key, 'Tip cannot exceed the refund amount');
});
test('invalid amounts cannot enable a refund', () => {
 for (const amount of [null, 0, -1, NaN, Infinity, 1.5]) assert.ok(check(amount, 0, 2390, 300));
 for (const tip of [null, -1, NaN, Infinity, 1.5]) assert.ok(check(100, tip, 2390, 300));
 assert.equal(check(100, 0, 100, 0), null);
});
