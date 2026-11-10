import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : [];
function fixture() {
  let index = 0, nextCalls = 0, refreshCalls = 0;
  const state = [], exports = {};
  const item = { id: 'notice', title: 'Retained notice', body: 'Details', type: 'STAFF_BOOKING_UPDATED', created_at: '2026-11-08', read_at: null };
  const query = { data: { pages: [{ items: [item], unread_count: 1 }] }, error: null, isPending: false, hasNextPage: true, isFetchNextPageError: false, refetch() { refreshCalls++; }, fetchNextPage() { nextCalls++; } };
  const react = {
    useState: initial => { const slot = index++; if (!(slot in state)) state[slot] = typeof initial === 'function' ? initial() : initial; return [state[slot], value => { state[slot] = typeof value === 'function' ? value(state[slot]) : value; }]; },
    useRef: initial => react.useState(() => ({ current: initial }))[0],
  };
  const deps = {
    react, 'react/jsx-runtime': { jsx, jsxs: jsx },
    'expo-router': { useLocalSearchParams: () => ({}) },
    '@tanstack/react-query': { useQueryClient: () => ({}), useInfiniteQuery: () => query },
    '../lib/i18n': { useT: () => x => x },
    '../design/theme': { useTheme: () => ({ colors: {}, dark: false }), fonts: {} },
    '../lib/preferences': { usePreferences: fn => fn({ locale: 'en' }) },
    '../lib/session': { errorText: () => 'Request failed' },
    '../lib/notificationText': { localizedNotification: x => x, notificationTime: () => 'Now' },
  };
  const load = (file, extra = '') => vm.runInNewContext(ts.transpileModule(readFileSync(file, 'utf8') + extra, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => deps[key] ?? new Proxy({}, { get: (_, name) => name }) });
  load('src/app/notifications.tsx', '\nexports.Notifications = Notifications;');
  load('src/components/NotificationFeed.tsx');
  const feedProps = () => { index = 0; return nodes(exports.Notifications({ userId: 'actor' })).find(n => n.type === 'NotificationFeed').props; };
  const render = () => nodes(exports.NotificationFeed(feedProps()));
  return { query, feedProps, render, calls: () => ({ nextCalls, refreshCalls }) };
}

test('failed next page retains notifications and offers page retry without a false end state', () => {
  const f = fixture(); f.query.error = Error(); f.query.isFetchNextPageError = true;
  let tree = f.render();
  assert.ok(tree.some(n => n.props.children === 'Retained notice'));
  assert.equal(tree.filter(n => n.type === 'ErrorState').length, 1);
  assert.equal(tree.some(n => n.props.children === "You've reached the end"), false);
  assert.equal(tree.some(n => n.props.label === 'Load more'), false);
  tree.find(n => n.type === 'ErrorState').props.onRetry();
  assert.deepEqual(f.calls(), { nextCalls: 1, refreshCalls: 0 });
  f.query.error = null; f.query.isFetchNextPageError = false;
  tree = f.render(); assert.ok(tree.some(n => n.props.label === 'Load more'));
});

test('failed refresh preserves previous empty state and routes Retry to refetch', () => {
  const f = fixture(); f.query.data.pages[0].items = []; f.query.error = Error();
  const tree = f.render();
  assert.ok(tree.some(n => n.type === 'EmptyState'));
  tree.find(n => n.type === 'ErrorState').props.onRetry();
  assert.deepEqual(f.calls(), { nextCalls: 0, refreshCalls: 1 });
});

test('initial and access-denied failures expose only retry, withholding stale notices and unread actions', () => {
  for (const status of [undefined, 401, 403]) {
    const f = fixture(); f.render();
    f.query.error = { response: { status } };
    if (!status) f.query.data = undefined;
    const tree = f.render();
    assert.equal(tree.filter(n => n.type === 'ErrorState').length, 1);
    assert.equal(tree.some(n => n.props.children === 'Retained notice'), false);
    assert.equal(tree.some(n => n.type === 'EmptyState'), false);
    assert.equal(tree.some(n => n.props.label === 'Load more'), false);
    assert.equal(tree.some(n => n.props.children === "You've reached the end"), false);
    if (status) assert.equal(f.feedProps().unreadCount, 0);
  }
});
