import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props, key) => ({ type, props, key });
const nodes = value => Array.isArray(value) ? value.flatMap(nodes) : value?.props ? [value, ...nodes(value.props.children)] : [];
function fixture(serviceId = 'service') {
  const detail = { data: { service: { id: 'service', name: 'Haircut' }, form: null }, isPending: false, isFetching: false, error: null, refetch() {} };
  const deps = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: { useState: value => [value, () => {}] },
    '../design/theme': { useTheme: () => ({ colors: {} }) },
    '../lib/organizations': { useOrganization: select => select({ organization: { id: 'org' } }) },
    '../lib/i18n': { useT: () => value => value },
    '../lib/session': { errorText: () => 'Refresh failed' },
    '@tanstack/react-query': { useQuery: config => config.enabled ? detail : {} },
  };
  const exports = {};
  const source = readFileSync('src/components/IntakeForms.tsx', 'utf8') + '\nexport { Content as TestContent };';
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => key.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[key] ?? new Proxy({}, { get: (_, name) => name })) });
  return { detail, render: () => exports.TestContent({ serviceId }) };
}
test('intake refresh errors retain the same editor position, type and key so drafts survive', () => {
  const f = fixture();
  const before = f.render().props.children[2];
  f.detail.error = new Error('offline');
  const after = f.render();
  assert.equal(after.props.children[2].type, before.type);
  assert.equal(after.props.children[2].key, before.key);
  assert.equal(after.props.children[2].props.data, before.props.data);
  assert.ok(nodes(after).some(node => node.type === 'ErrorState'));
});
test('initial intake failure offers retry without an editor or endless spinner', () => {
  const f = fixture(); f.detail.data = undefined; f.detail.error = new Error('offline');
  const result = nodes(f.render());
  assert.ok(result.some(node => node.type === 'ErrorState'));
  assert.ok(!result.some(node => node.type === 'LoadingState' || node.type?.name === 'Editor'));
});
test('intake passes the current fetching state into the retained editor', () => {
  const f = fixture(); f.detail.isFetching = true;
  assert.equal(f.render().props.children[2].props.fetching, true);
});

test('intake directory initial failure does not claim there are no services', () => {
  const list = fixture('');
  list.detail.data = undefined;
  list.detail.error = new Error('offline');
  const result = nodes(list.render());
  assert.ok(result.some(node => node.type === 'ErrorState'));
  assert.ok(!result.some(node => node.type === 'EmptyState'));
});
test('intake directory only shows empty guidance after a successful empty response', () => {
  const f = fixture('');
  f.detail.data = { items: [], total: 0 };
  assert.ok(nodes(f.render()).some(node => node.type === 'EmptyState'));
});

function editorFixture(readFailed = false) {
  const question = { id: 'q', label: 'Choice', type: 'CHOICE', required: false, options: ['First', 'Second'] };
  let fieldWrites = 0; const actions = [];
  const deps = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: { useState: value => [value, () => { if (Array.isArray(value)) fieldWrites++; }] },
    'react-native': { View: 'View', useWindowDimensions: () => ({ width: 1376 }) },
    '../design/theme': { useTheme: () => ({ colors: {} }) },
    '../lib/organizations': { useOrganization: select => select({ organization: { id: 'org' } }) },
    '../lib/preferences': { usePreferences: select => select({ locale: 'ru' }) },
    '../lib/i18n': { useT: () => value => value },
    '../hooks/useUnsavedChanges': { useUnsavedChanges() {} },
    '@tanstack/react-query': { useMutation: () => ({isPending:false, reset:()=>actions.push("reset"),mutate:()=>actions.push("publish")}), useQueryClient: () => ({}) },
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/components/IntakeForms.tsx', 'utf8') + '\nexport { Editor as TestEditor };', { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => key.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[key] ?? new Proxy({}, { get: (_, name) => name })) });
  const result = nodes(exports.TestEditor({ data: { service: { name: 'QA' }, form: { revision: 1, current: { fields: [question] }, versions: [] } }, page: 1, setPage() {}, fetching: false, readFailed }));
  return { result, actions, writes: () => fieldWrites };
}
test('reselecting the current intake question type preserves its options', () => {
  const fixture = editorFixture();
  const picker = fixture.result.find(node => node.type === 'OptionPicker');
  picker.props.onChange('CHOICE');
  assert.equal(fixture.writes(), 0);
  picker.props.onChange('TEXT');
  assert.equal(fixture.writes(), 1);
});
test('intake choice input accommodates twenty maximum-length options and separators', () => {
  const field = editorFixture().result.find(node => node.type === 'Field' && node.props.label === 'Options, one per line');
  const input = Array.from({ length: 20 }, (_, i) => String(i).padStart(2, '0') + 'x'.repeat(148)).join('\n');
  assert.equal(input.length, 3019);
  assert.ok(field.props.maxLength >= input.length);
});

test('retained intake read error reaches editor without resetting its draft key',()=>{const f=fixture();const before=f.render().props.children[2];f.detail.error=Error('offline');const after=f.render().props.children[2];assert.equal(after.props.readFailed,true);assert.equal(after.key,before.key);f.detail.error=null;assert.equal(f.render().props.children[2].props.readFailed,false);});
test('failed intake refresh disables editing and blocks publish review even on direct handler invocation',()=>{const f=editorFixture(true);const publish=f.result.find(n=>n.type==='Button'&&n.props.label==='Publish version');assert.equal(publish.props.disabled,true);publish.props.onPress();assert.deepEqual(f.actions,[]);assert.ok(f.result.filter(n=>n.type==='Field').every(n=>n.props.editable===false));const recovered=editorFixture(false);recovered.result.find(n=>n.type==='Button'&&n.props.label==='Publish version').props.onPress();assert.deepEqual(recovered.actions,['reset']);});
