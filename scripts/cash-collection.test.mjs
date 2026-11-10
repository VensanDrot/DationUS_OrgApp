import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + file, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
        },
      },
    ).outputText,
    { exports, require: (key) => deps[key] },
  );
  return exports;
}
const { cashCollection } = load("src/lib/cashCollection.ts");
const booking = {
  id: "booking-a",
  status: "CONFIRMED",
  total_cents: 10000,
  class_coverage_cents: 3000,
  cancellation_fee_cents: 2500,
  cancellation_fee_waived: false,
  tips_allowed_snapshot: true,
};
const ledger = {
  summary: { paidCents: 2000 },
  cancellation_fee_summary: { paidCents: 500 },
};
test("cash balance subtracts class coverage and service payments, independently of fee payments", () => {
  const result = cashCollection(booking, ledger);
  assert.equal(result.allocation, "SERVICE");
  assert.equal(result.remaining, 5000);
  assert.equal(result.collectible, true);
  assert.equal(
    cashCollection(booking, { ...ledger, summary: { paidCents: 20000 } })
      .remaining,
    0,
  );
});
test("cancelled and no-show bookings collect only their remaining fee", () => {
  for (const status of ["CANCELLED", "NO_SHOW"]) {
    const result = cashCollection({ ...booking, status }, ledger);
    assert.equal(result.allocation, "CANCELLATION_FEE");
    assert.equal(result.remaining, 2000);
  }
});
test("waived and zero policy fees cannot be collected; disabled tips stay disabled", () => {
  for (const patch of [
    { cancellation_fee_waived: true },
    { cancellation_fee_cents: 0 },
  ]) {
    const result = cashCollection(
      { ...booking, status: "NO_SHOW", ...patch, tips_allowed_snapshot: false },
      ledger,
    );
    assert.equal(result.collectible, false);
    assert.equal(result.remaining, 0);
    assert.equal(result.tipsAllowed, false);
  }
});
test("an unavailable ledger does not pretend the full price is still due", () => {
  assert.equal(cashCollection(booking).remaining, null);
});
test("management payments load their booking and preserve the form on refresh errors", async () => {
  const jsx = (type, props, key) => ({ type, props, key });
  let query;
  let options;
  const calls = [];
  const { default: Page } = load("src/app/booking/payments/[id].tsx", {
    axios: { isAxiosError: (error) => error?.isAxiosError === true },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "expo-router": { useLocalSearchParams: () => ({ id: "booking-a" }) },
    "@tanstack/react-query": {
      useQuery: (o) => {
        options = o;
        return query;
      },
    },
    "../../../components/OrganizationGate": { OrganizationGate: "Gate" },
    "../../../components/Payments": { Payments: "Payments" },
    "../../../components/ui": { Screen: "Screen", Muted: "Muted" },
    "../../../components/ListControls": { BackButton: "BackButton" },
    "../../../components/PageElements": { ErrorState: "ErrorState" },
    "../../../lib/organizations": {
      useOrganization: (fn) => fn({ organization: { id: "org-a", branch_scope: null, effective_permissions: ["VIEW_BOOKINGS", "VIEW_BILLING"] } }),
    },
    "../../../lib/session": {
      useSession: (fn) => fn({ user: { id: "user-a" } }),
      errorText: () => "Could not refresh",
      api: {
        get: async (...args) => {
          calls.push(args);
          return { data: booking };
        },
      },
    },
    "../../../lib/i18n": { useT: () => (s) => s },
  });
  const details = Page().props.children;
  query = { data: booking, isFetching: false, isError: false };
  let screen = details.type(details.props);
  assert.equal(screen.type, "Payments");
  assert.equal(screen.props.booking, booking);
  assert.equal(await options.queryFn({ signal: undefined }), booking);
  assert.equal(calls[0][0], "/orgs/org-a/bookings/booking-a");
  query = { ...query, isError: true, error: Error("offline") };
  screen = details.type(details.props);
  assert.equal(screen.type, "Payments");
  assert.equal(screen.props.bookingError, "Could not refresh");
  query = { ...query, data: undefined };
  assert.equal(
    details.type(details.props).props.children.at(-1).type,
    "ErrorState",
  );
});
