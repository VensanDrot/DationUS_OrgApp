import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children), ...nodes(x.props.actions)] : [];
function setup({ members = 0, active = true, allowed = true } = {}) {
  let index = 0, pending = false, writes = 0;
  const state = [];
  const role = { id: 'role', name: 'Reception', description: 'Front desk work', is_fixed: false, is_custom: true, is_active: active, member_count: members, permissions: ['VIEW_BOOKINGS'] };
  const org = { id: 'org' };
  const mutation = { get isPending() { return pending; }, reset() {}, mutate() { writes++; } };
  const deps = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: { useState: initial => { const i = index++; if (!(i in state)) state[i] = initial; return [state[i], v => state[i] = v]; } },
    'react-native': { View: 'View', Pressable: 'Pressable', useWindowDimensions: () => ({ width: 402 }) },
    '../../design/theme': { useTheme: () => ({ colors: {} }) },
    '../../lib/organizations': { useOrganization: select => select({ organization: org }), permits: () => allowed },
    '../../lib/i18n': { useT: () => (key, values = {}) => key.replace(/{{(.*?)}}/g, (_, key) => values[key]) },
    '../../hooks/useUnsavedChanges': { useUnsavedChanges() {} },
    '../../lib/unsavedChanges': { requestLeave: fn => fn() },
    '@tanstack/react-query': { useQueryClient: () => ({}), useMutation: () => mutation, useQuery: ({ queryKey }) => ({ data: queryKey.at(-1) === 'roles' ? [role] : {}, isPending: false }) },
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/app/team/roles.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => deps[key] ?? new Proxy({}, { get: (_, key) => key }) });
  const Content = exports.default().props.children.type;
  return { render: () => { index = 0; return nodes(Content()); }, setPending: value => pending = value, writes: () => writes };
}
const button = (tree, label) => tree.find(n => n.type === 'Button' && n.props.label === label);
test('role changes require an edited valid draft and confirmation; discard restores the saved role without a write', () => {
  const h = setup(); let n = h.render();
  assert.equal(button(n, 'Save role').props.disabled, true);
  assert.equal(button(n, 'Discard changes').props.disabled, true);
  n.find(x => x.type === 'Field' && x.props.label === 'Description').props.onChangeText('Unsaved');
  n = h.render(); assert.equal(button(n, 'Save role').props.disabled, false);
  button(n, 'Save role').props.onPress(); n = h.render();
  assert.equal(button(n, 'Confirm and save').props.disabled, true);
  button(n, 'Cancel').props.onPress(); n = h.render();
  button(n, 'Discard changes').props.onPress(); n = h.render();
  assert.equal(n.find(x => x.type === 'Field' && x.props.label === 'Description').props.value, 'Front desk work');
  assert.equal(button(n, 'Save role').props.disabled, true); assert.equal(h.writes(), 0);
});
test('role retirement remains blocked for assigned roles and edits lock during a pending save', () => {
  const h = setup({ members: 1 }); let n = h.render();
  assert.equal(button(n, 'Retire').props.disabled, true);
  n.find(x => x.type === 'Field' && x.props.label === 'Description').props.onChangeText('Unsaved');
  h.setPending(true); n = h.render();
  assert.equal(button(n, 'Save role').props.disabled, true);
  assert.equal(button(n, 'Discard changes').props.disabled, true);
  assert.equal(n.find(x => x.type === 'Field' && x.props.label === 'Description').props.editable, false);
  const retired = setup({ active: false, allowed: false }).render();
  assert.equal(button(retired, 'Restore role').props.disabled, true);
  assert.equal(button(retired, 'Retire'), undefined);
});
