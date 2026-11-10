import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children), ...nodes(x.props.actions)] : [];
function setup({ members = 0, active = true, allowed = true, locale = "en" } = {}) {
  let index = 0, pending = false, actor = { id: 'user' }, organization = { id: 'org' }, mode = 'management';
  let outcome = async () => ({ data: {} }), refreshed = 0;
  const state = [], writes = [];
  const messages = JSON.parse(readFileSync(`src/locales/${locale}.json`, "utf8"));
  const role = { id: 'role', name: 'Reception', description: 'Front desk work', is_fixed: false, is_custom: true, is_active: active, member_count: members, permissions: ['VIEW_BOOKINGS'] };
  const react = {
    useState: initial => { const i = index++; if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial; return [state[i], v => state[i] = typeof v === 'function' ? v(state[i]) : v]; },
    useRef: initial => { const i = index++; if (!(i in state)) state[i] = { current: initial }; return state[i]; },
  };
  const useOrganization = Object.assign(select => select({ organization }), { getState: () => ({ organization, mode }) });
  const useSession = Object.assign(select => select({ user: actor }), { getState: () => ({ user: actor }) });
  const api = Object.fromEntries(['post', 'patch', 'delete'].map(method => [method, async (...args) => { writes.push({ method, args }); return outcome(); }]));
  const permissionChecks = [];
  const orgModule = { useOrganization, permits: (_, permissions, wide) => { permissionChecks.push({ permissions, wide }); return typeof allowed === 'function' ? allowed(permissions) : allowed; } };
  const sessionModule = { api, useSession, errorText: (error, fallback) => error?.message || fallback };
  const query = { useQueryClient: () => ({ invalidateQueries: async () => {} }), useQuery: ({ queryKey }) => ({ data: queryKey.at(-1) === 'roles' ? [role] : {}, isPending: false }) };
  const hookDeps = {
    react, '@tanstack/react-query': query, '../lib/session': sessionModule, '../lib/organizations': orgModule,
    '../lib/validationError': { LocalValidationError: class extends Error {} }, './useUnsavedChanges': { useUnsavedChanges() {} },
  };
  const hookExports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/hooks/useWorkspaceAction.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: hookExports, require: key => hookDeps[key] });
  const deps = {
    'react/jsx-runtime': { jsx, jsxs: jsx }, react,
    'react-native': { View: 'View', Pressable: 'Pressable', useWindowDimensions: () => ({ width: 402 }) },
    '../../design/theme': { useTheme: () => ({ colors: {} }) },
    '../../lib/organizations': orgModule, '../../lib/session': sessionModule,
    '../../lib/team/refreshAccess': { refreshTeamAccess: async () => { refreshed++; } },
    '../../hooks/useWorkspaceAction': { useWorkspaceAction: (...args) => { const action = hookExports.useWorkspaceAction(...args); return { ...action, busy: pending || action.busy }; } },
    '../../lib/i18n': { useT: () => (key, values = {}) => (messages[key] ?? key).replace(/{{(.*?)}}/g, (_, key) => values[key]) },
    '../../hooks/useUnsavedChanges': { useUnsavedChanges() {} },
    '../../lib/unsavedChanges': { requestLeave: fn => fn() },
    '@tanstack/react-query': query,
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/app/team/roles.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => deps[key] ?? new Proxy({}, { get: (_, key) => key }) });
  const Content = exports.default().props.children.type;
  return { render: () => { index = 0; return nodes(Content()); }, setPending: value => pending = value, writes: () => writes.length, posts: writes, role, permissionChecks,
    outcome: fn => { outcome = fn; }, revoke: () => { allowed = false; }, switchOrg: () => { organization = { id: 'other' }; }, switchUser: () => { actor = { id: 'other' }; }, workerMode: () => { mode = 'worker'; }, refreshed: () => refreshed };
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

const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
function prepare(h) {
  h.render().find(n => n.type === 'Field' && n.props.label === 'Description').props.onChangeText('Edited draft');
  button(h.render(), 'Save role').props.onPress();
  h.render().find(n => n.type === 'Field' && n.props.label === 'Reason for change').props.onChangeText('Needed access');
  return button(h.render(), 'Confirm and save');
}
test('role write is single flight, locks confirmation, and refreshes access after success', async () => {
  const h = setup(); let resolve; h.outcome(() => new Promise(r => { resolve = r; }));
  const confirm = prepare(h); confirm.props.onPress(); confirm.props.onPress();
  assert.equal(h.writes(), 1); assert.equal(button(h.render(), 'Confirm and save').props.disabled, true);
  resolve({ data: {} }); await flush();
  assert.equal(h.refreshed(), 1); assert.equal(button(h.render(), 'Confirm and save'), undefined);
  assert.ok(h.permissionChecks.some(check => check.wide === true && check.permissions.includes('UPDATE_ROLE')));
});
for (const transition of ['revoke', 'switchOrg', 'switchUser', 'workerMode']) {
  test(`role confirmation rejects stale ${transition} before write`, async () => {
    const h = setup(), confirm = prepare(h); h[transition]();
    confirm.props.onPress(); await flush(); assert.equal(h.writes(), 0);
  });
  test(`role result ignores stale ${transition}`, async () => {
    const h = setup(); let resolve; h.outcome(() => new Promise(r => { resolve = r; }));
    prepare(h).props.onPress(); h[transition](); resolve({ data: {} }); await flush();
    assert.equal(h.refreshed(), 0);
  });
}
test('role backend validation preserves draft and remains correctable', async () => {
  const h = setup(); h.outcome(async () => { throw Object.assign(new Error('Name already used'), { response: { status: 422 } }); });
  prepare(h).props.onPress(); await flush();
  let tree = h.render(); assert.equal(tree.find(n => n.type === 'Field' && n.props.label === 'Description').props.value, 'Edited draft');
  assert.equal(button(tree, 'Confirm and save').props.disabled, false);
  assert.equal(tree.find(n => n.type === 'ActionFeedback').props.action.error, 'Name already used');
  h.outcome(async () => ({ data: {} })); button(tree, 'Confirm and save').props.onPress(); await flush(); assert.equal(h.writes(), 2);
});
test('ambiguous role result blocks replay through the confirmation handler', async () => {
  const h = setup(); h.outcome(async () => { throw new Error('Network unavailable'); });
  const confirm = prepare(h); confirm.props.onPress(); await flush();
  const tree = h.render(); assert.equal(button(tree, 'Confirm and save').props.disabled, true);
  button(tree, 'Confirm and save').props.onPress(); await flush(); assert.equal(h.writes(), 1);
});
test('role updated to retired while confirmation is open cannot be saved', async () => {
  const h = setup(), confirm = prepare(h); h.role.is_active = false;
  confirm.props.onPress(); await flush(); assert.equal(h.writes(), 0);
});


for (const [operation, permission, active, method, endpoint] of [
  ['create', 'CREATE_ROLE', true, 'post', '/orgs/org/roles'],
  ['retire', 'DELETE_ROLE', true, 'delete', '/orgs/org/roles/role'],
  ['restore', 'UPDATE_ROLE', false, 'post', '/orgs/org/roles/role/restore'],
]) {
  test(`${operation} checks its exact organization-wide permission`, async () => {
    const h = setup({ active, allowed: permissions => permissions.includes(permission) });
    if (operation === 'create') {
      button(h.render(), 'Create role').props.onPress();
      h.render().find(n => n.type === 'Field' && n.props.label === 'Role name').props.onChangeText('New role');
      button(h.render(), 'Save role').props.onPress();
    } else button(h.render(), operation === 'retire' ? 'Retire' : 'Restore role').props.onPress();
    h.render().find(n => n.type === 'Field' && n.props.label === (operation === 'retire' ? 'Reason' : 'Reason for change')).props.onChangeText('Approved change');
    const confirm = button(h.render(), operation === 'create' ? 'Confirm and save' : operation === 'retire' ? 'Retire role' : 'Confirm and restore');
    assert.equal(confirm.props.disabled, false); confirm.props.onPress(); await flush();
    assert.equal(h.posts[0].method, method); assert.equal(h.posts[0].args[0], endpoint);
    assert.ok(h.permissionChecks.some(check => check.wide === true && check.permissions.includes(permission)));
  });
}


for (const [locale, expectedOne, expectedMany] of [
  ['en', '1 permission', '2 permissions'],
  ['es', '1 permiso', '2 permisos'],
  ['ru', '1 разрешение', 'Разрешений: 2'],
]) {
  for (const [count, expected] of [[1, expectedOne], [2, expectedMany]]) {
    test(`role header and confirmation use complete ${locale} permission count for ${count}`, () => {
      const h = setup({ locale });
      h.role.permissions = Array(count).fill('VIEW_BOOKINGS');
      const messages = JSON.parse(readFileSync(`src/locales/${locale}.json`, 'utf8'));
      button(h.render(), messages.Retire).props.onPress();
      const tree = h.render();
      assert.ok(tree.some(n => n.type === 'Muted' && n.props.children === expected));
      const summary = tree.find(n => n.type === 'Label' && Array.isArray(n.props.children) && n.props.children.includes('Reception'));
      assert.ok(summary, 'confirmation summary');
      assert.ok(summary.props.children.includes(expected));
    });
  }
}
