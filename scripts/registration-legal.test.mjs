import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function fixture() {
  let index = 0, tree, posts = 0, retries = 0;
  const states = [0, 'QA', 'User', 'qa@example.invalid', 'Password1', true, '', '', '', false];
  const query = { data: { terms: { version: '1' }, privacy: { version: '1' } }, isError: true, isLoading: false, isFetching: false, refetch: async () => { retries++; } };
  const jsx = (type, props) => ({ type, props });
  const ui = Object.fromEntries(['Title', 'Label', 'Muted', 'Button', 'Card'].map(x => [x, x]));
  const deps = {
    react: { useRef: x => ({ current: x }), useState: value => { const i = index++; if (!(i in states)) states[i] = value; return [states[i], next => { states[i] = next; }]; } },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-native': { View: 'View', Pressable: 'Pressable' },
    'expo-router': { Redirect: 'Redirect', router: { push() {} } },
    '@tanstack/react-query': { useQuery: () => query },
    'lucide-react-native': { Check: 'Check', MailCheck: 'MailCheck' },
    '../design/theme': { useTheme: () => ({ colors: {} }) },
    '../hooks/useNow': { useNow: () => 0 },
    '../lib/pendingInvite': { usePendingInvite: f => f({ token: null }) },
    '../lib/i18n': { useT: () => x => x },
    '../lib/session': { useSession: f => f({ user: null }), api: { post: async () => { posts++; return { data: {} }; } }, errorText: e => String(e) },
    '../components/ui': ui,
  };
  for (const name of ['OtpInput', 'ResponsiveFields', 'AuthLayout', 'PasswordField', 'Field']) deps['../components/' + name] = { [name]: name };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/app/register.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => { assert.ok(deps[key], key); return deps[key]; } });
  function render() { index = 0; tree = exports.default(); return tree; }
  function nodes(node = tree) { if (!node || typeof node !== 'object') return []; if (Array.isArray(node)) return node.flatMap(nodes); return [node, ...nodes(node.props?.children ?? null)]; }
  render();
  return { query, render, nodes, get posts() { return posts; }, get retries() { return retries; } };
}
test('registration explains failed legal reads and refuses cached consent until recovery', async () => {
  const f = fixture();
  assert.ok(f.nodes().some(n => n.props?.accessibilityRole === 'alert' && n.props.children === 'The document could not be loaded. Please try again.'));
  const submit = () => f.nodes().find(n => n.props?.label === 'Create account');
  assert.equal(submit().props.disabled, true);
  await submit().props.onPress();
  assert.equal(f.posts, 0);
  assert.equal(f.nodes().find(n => n.props?.accessibilityRole === 'checkbox').props.disabled, true);
  f.nodes().find(n => n.props?.label === 'Try again').props.onPress();
  assert.equal(f.retries, 1);
  f.query.isFetching = true; f.render();
  assert.equal(f.nodes().find(n => n.props?.label === 'Try again').props.disabled, true);
  f.query.isFetching = false; f.query.isError = false; f.render();
  assert.equal(submit().props.disabled, false);
  assert.equal(f.nodes().some(n => n.props?.accessibilityRole === 'alert'), false);
});
test('registration explains initial document loading without permitting consent', () => {
  const f = fixture(); f.query.data = undefined; f.query.isError = false; f.query.isLoading = true; f.render();
  assert.ok(f.nodes().some(n => n.props?.children === 'Loading document'));
  assert.equal(f.nodes().find(n => n.props?.label === 'Create account').props.disabled, true);
});
