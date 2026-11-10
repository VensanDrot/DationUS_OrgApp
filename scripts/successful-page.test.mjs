import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
function harness() {
  let saved = null;
  const exports = {};
  runInNewContext(ts.transpileModule(readFileSync(new URL('../src/hooks/useSuccessfulPage.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, {
    exports, require: () => ({ useState: () => [saved, value => { saved = value; }] }),
  });
  return exports.useSuccessfulPage;
}
const success = data => ({ data, isSuccess: true, isFetching: false, error: null });
const loading = { data: undefined, isSuccess: false, isFetching: true, error: null };
test('page, total and rows advance together only after success; failure retains prior page', () => {
  const use = harness(), first = { page: 1, total: 48, items: ['first'] }, second = { page: 2, total: 49, items: ['second'] };
  assert.equal(use('owner/org/filter', success(first)), first);
  assert.equal(use('owner/org/filter', loading), first);
  assert.equal(use('owner/org/filter', { ...loading, isFetching: false, error: new Error('offline') }), first);
  assert.equal(use('owner/org/filter', { ...success(second), isFetching: true }), first);
  assert.equal(use('owner/org/filter', success(second)), second);
});
test('account, organization, permission or filter scope changes drop old data', () => {
  const use = harness();
  use('old-scope', success({ page: 2, total: 48 }));
  assert.equal(use('new-scope', loading), undefined);
  assert.equal(use('old-scope', loading), undefined);
});
for (const status of [401, 403]) test(`authorization failure ${status} clears retained page`, () => {
  const use = harness();
  use('scope', success({ page: 2, total: 48 }));
  assert.equal(use('scope', { ...loading, isFetching: false, error: { response: { status } } }), undefined);
  assert.equal(use('scope', loading), undefined);
});
