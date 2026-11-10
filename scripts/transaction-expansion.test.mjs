import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : [];
function fixture(file, exportName, extra = '') {
  let index = 0, allowed = true;
  const states = [], navigation = [], queries = [], requests = [];
  const org = { id: 'org' }, user = { id: 'user' };
  const data = { items: [{ id: 'booking', starts_at: '2026-10-12T14:00:00Z', status: 'CANCELLED', service_name_snapshot: 'Course visit', worker_name_snapshot: 'Worker', branch_name_snapshot: 'Branch', branch_timezone_snapshot: 'America/New_York' }], total: 24, has_more: true };
  const deps = {
    react: { useState: initial => { const i = index++; if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial; return [states[i], value => states[i] = typeof value === 'function' ? value(states[i]) : value]; } },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-native': { View: 'View', Pressable: 'Pressable', useWindowDimensions: () => ({ width: 402 }) },
    'expo-router': { router: { push: x => navigation.push(x) } },
    '../lib/i18n': { useT: () => s => s },
    '../lib/preferences': { usePreferences: f => f({ locale: 'en' }) },
    '../design/theme': { useTheme: () => ({ colors: {} }), fonts: {} },
    '../lib/organizations': { useOrganization: f => f({ organization: org }), permits: () => allowed },
    '../lib/session': { useSession: f => f({ user }), api: { get: async (...args) => { requests.push(args); return { data }; } }, errorText: () => 'error' },
    '../lib/unsavedChanges': { requestLeave: fn => fn() },
    '@tanstack/react-query': { useQuery: q => { queries.push(q); return { data, isFetching: false }; } },
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(file, 'utf8') + extra, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText, { exports, Intl, Date, require: key => key.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[key] ?? new Proxy({}, { get: (_, key) => key })) });
  return { navigation, queries, requests, data, org, user, setAllowed: value => allowed = value, render: props => { index = 0; return nodes(exports[exportName](props)); } };
}
const row = { id: 'payment', enrollment_id: 'enrollment', type: 'PAYMENT', currency: 'USD', settlement_status: 'SUCCEEDED', customer_billed_cents: 18000, tip_cents: 0, net_proceeds_cents: 18000, created_at: '2026-10-09T12:00:00Z', booking: { id: 'booking' } };
test('enrollment transaction expands and collapses visits without navigating away', () => {
  const f = fixture('src/app/transactions.tsx', 'Transaction', '\nexports.Transaction=Transaction;');
  let n = f.render({ row });
  assert.equal(n.some(x => x.type === 'RelatedBookings'), false);
  n.find(x => x.type === 'Pressable').props.onPress(); n = f.render({ row });
  assert.equal(n.find(x => x.type === 'Pressable').props.accessibilityState.expanded, true);
  assert.equal(n.find(x => x.type === 'RelatedBookings').props.enrollmentId, 'enrollment');
  assert.equal(n.find(x => x.type === 'RelatedBookings').props.variant, 'associated');
  assert.equal(f.navigation.length, 0);
  n.find(x => x.type === 'Pressable').props.onPress(); n = f.render({ row });
  assert.equal(n.some(x => x.type === 'RelatedBookings'), false);
  n = f.render({ row: { ...row, enrollment_id: null } }); n.find(x => x.type === 'Pressable').props.onPress();
  assert.equal(f.navigation[0].params.id, 'booking');
  f.setAllowed(false); n = f.render({ row: { ...row, enrollment_id: null } }); assert.equal(n.find(x => x.type === 'Pressable').props.disabled, true);
});
test('associated visits require booking permission and use scoped, cancellable 20-row pagination', async () => {
  const f = fixture('src/components/RelatedBookings.tsx', 'RelatedBookings');
  const props = { enrollmentId: 'enrollment', variant: 'associated' };
  f.setAllowed(false); let n = f.render(props);
  assert.equal(f.queries.at(-1).enabled, false);
  assert.ok(n.some(x => x.props.children === 'Booking-view permission is required to see associated visits.'));
  assert.equal(n.some(x => x.type === 'Button'), false);
  f.setAllowed(true); n = f.render(props);
  const query = f.queries.at(-1), signal = new AbortController().signal;
  await query.queryFn({ signal });
  assert.equal(f.requests[0][0], '/orgs/org/bookings');
  assert.equal(f.requests[0][1].params.class_enrollment_id, 'enrollment');
  assert.equal(f.requests[0][1].params.pageSize, 20);
  assert.equal(f.requests[0][1].signal, signal);
  assert.ok(query.queryKey.includes('user')); assert.ok(query.queryKey.includes('org'));
  assert.ok(n.some(x => x.props.children === 'Cancelled'));
  n.find(x => x.type === 'Pagination').props.onChange(2); f.render(props);
  await f.queries.at(-1).queryFn({ signal }); assert.equal(f.requests[1][1].params.page, 2);
  n.find(x => x.type === 'Button').props.onPress(); assert.equal(f.navigation[0].params.id, 'booking');
});
