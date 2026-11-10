import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function fixture() {
  const booking = { id: "booking", customer_name_snapshot: "Private customer" };
  const query = { data: booking, error: null, isError: false, isFetching: false, retries: 0, refetch() { this.retries++; } };
  const jsx = (type, props) => ({ type, props });
  const exports = {};
  const deps = {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    axios: { isAxiosError: e => !!e?.isAxiosError },
    "expo-router": { router: { canGoBack: () => false, replace() {} } },
    "@tanstack/react-query": { useQuery: () => query },
    "../../../lib/organizations": { useOrganization: f => f({ organization: { id: "org", branch_scope: null, effective_permissions: ["VIEW_BOOKINGS", "VIEW_BILLING"] } }) },
    "../../../lib/session": { useSession: f => f({ user: { id: "user" } }), errorText: e => e.message },
    "../../../lib/i18n": { useT: () => text => text },
  };
  const source = fs.readFileSync("src/app/booking/payments/[id].tsx", "utf8") + "\nexports.Details = Details;";
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  vm.runInNewContext(compiled, { exports, require: name => deps[name] ?? new Proxy({}, { get: (_, key) => key }) });
  return { query, booking, render: () => exports.Details({ id: "booking" }) };
}
const nodes = value => Array.isArray(value) ? value.flatMap(nodes) : value?.props ? [value, ...Object.values(value.props).flatMap(nodes)] : [];
for (const status of [401, 403, 404]) test(`booking payment ${status} hides cached payment content and exposes retry`, () => {
  const f = fixture();
  assert.equal(f.render().type, "Payments");
  Object.assign(f.query, { isError: true, error: { isAxiosError: true, response: { status }, message: "Unavailable" } });
  const tree = nodes(f.render());
  assert.equal(tree.some(n => n.type === "Payments"), false);
  tree.find(n => n.type === "ErrorState").props.onRetry();
  assert.equal(f.query.retries, 1);
  Object.assign(f.query, { isError: false, error: null });
  assert.equal(f.render().type, "Payments");
});
test("temporary booking payment failure retains the payment subtree and propagates its write lock", () => {
  const f = fixture();
  Object.assign(f.query, { isError: true, error: { isAxiosError: true, response: { status: 503 }, message: "Offline" } });
  const result = f.render();
  assert.equal(result.type, "Payments");
  assert.equal(result.props.booking, f.booking);
  assert.equal(result.props.bookingError, "Offline");
  assert.equal(result.props.paymentLink(false, () => {}, () => {}).props.bookingBlocked, true);
  result.props.onRefreshBooking();
  assert.equal(f.query.retries, 1);
});

function workerFixture() {
  const booking = { id: "booking", worker_can_manage: true };
  const query = { data: [booking], error: null, isError: false, isSuccess: true, isFetching: false, retries: 0, refetch() { this.retries++; } };
  const jsx = (type, props) => ({ type, props });
  const exports = {};
  const deps = {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    axios: { isAxiosError: e => !!e?.isAxiosError },
    "expo-router": { useLocalSearchParams: () => ({ id: "booking", date: "2026-11-12" }), router: {} },
    "@tanstack/react-query": { useQuery: () => query },
    "../../lib/organizations": { useOrganization: f => f({ workerOrganization: { id: "org", worker_id: "worker", branches: [{ id: "branch" }], permissions: ["RECORD_OWN_PAYMENT", "SEND_OWN_PAYMENT_LINK"] } }) },
    "../../lib/session": { useSession: f => f({ user: { id: "user" } }), errorText: e => e.message },
    "../../lib/i18n": { useT: () => text => text },
  };
  const source = fs.readFileSync("src/app/worker-payment/[id].tsx", "utf8") + "\nexports.Details = Details;";
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  vm.runInNewContext(compiled, { exports, require: name => deps[name] ?? new Proxy({}, { get: (_, key) => key }) });
  return { query, booking, render: () => exports.Details() };
}
for (const status of [401, 403, 404]) test(`worker payment ${status} hides cached booking and exposes retry`, () => {
  const f = workerFixture();
  assert.equal(f.render().type, "Payments");
  Object.assign(f.query, { isError: true, isSuccess: false, error: { isAxiosError: true, response: { status }, message: "Unavailable" } });
  const tree = nodes(f.render());
  assert.equal(tree.some(n => n.type === "Payments"), false);
  tree.find(n => n.type === "Button" && n.props.label === "Retry").props.onPress();
  assert.equal(f.query.retries, 1);
  Object.assign(f.query, { isError: false, isSuccess: true, error: null });
  assert.equal(f.render().type, "Payments");
});
test("temporary worker payment failure retains payment draft and locks payment-link submission", () => {
  const f = workerFixture();
  Object.assign(f.query, { isError: true, isSuccess: false, error: { isAxiosError: true, response: { status: 503 }, message: "Offline" } });
  const result = f.render();
  assert.equal(result.type, "Payments");
  assert.equal(result.props.booking, f.booking);
  assert.equal(result.props.bookingError, "Offline");
  assert.equal(result.props.paymentLink(false, () => {}, () => {}).props.bookingBlocked, true);
  result.props.onRefreshBooking();
  assert.equal(f.query.retries, 1);
});
