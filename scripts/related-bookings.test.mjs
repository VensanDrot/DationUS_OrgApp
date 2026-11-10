import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const jsx = (type, props) => ({ type, props });
function load(path, deps) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      Intl,
      Date,
      require: (key) => { if (key.endsWith('/usePaginatedQuery')) return paginatedQueryMock(deps);
        if (!(key in deps)) throw new Error(key);
        return deps[key];
       },
    },
  );
  return exports;
}
const orgs = load("src/lib/organizations.ts", {
  zustand: { create: () => () => {} },
});
function fixture(allowed, creation = false, blockNavigation = false) {
  const guarded = [];
  const requests = [],
    destinations = [],
    configs = [];
  const organization = {
    id: "org-a",
    role: { name: "MANAGER" },
    branch_scope: ["branch-a"],
    effective_permissions: creation
      ? load("src/lib/rebooking.ts", {}).bookingCreationPermissions
      : allowed
        ? ["VIEW_BOOKINGS"]
        : ["VIEW_CUSTOMERS"],
  };
  const data = {
    items: [
      {
        id: "booking-a",
        service_name_snapshot: "Haircut",
        starts_at: "2026-10-04T12:00:00Z",
        branch_timezone_snapshot: "America/New_York",
        branch_name_snapshot: "Branch A",
        worker_name_snapshot: "Alex",
        status: "CONFIRMED",
        currency: "USD",
        total_cents: 12345,
      },
    ],
    total: 41,
    has_more: true,
  };
  const { RelatedBookings } = load("src/components/RelatedBookings.tsx", {
    "../lib/rebooking": load("src/lib/rebooking.ts", {}),
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: { useState: (init) => [init, () => {}] },
    "react-native": { View: "View", Pressable: "Pressable", useWindowDimensions: () => ({ width: 402 }) },
    "lucide-react-native": { CalendarClock: "CalendarClock", ExternalLink: "ExternalLink" },
    "../design/theme": { fonts: {}, useTheme: () => ({ colors: {} }) },
    "../lib/unsavedChanges": { requestLeave: fn => { guarded.push(fn); if (!blockNavigation) fn(); } },
    "expo-router": { router: { push: (x) => destinations.push(x) } },
    "@tanstack/react-query": {
      useQuery: (q) => {
        configs.push(q);
        return { data, isFetching: false, isPending: false };
      },
    },
    "./ui": { Button: "Button", Card: "Card", Label: "Label", Title: "Title", Muted: "Muted" },
    "./PageElements": { EmptyState: "EmptyState", ErrorState: "ErrorState" },
    "./ListControls": { RowLink: "RowLink", Pagination: "Pagination" },
    "./LoadingState": { LoadingState: "LoadingState" },
    "./StatusBadge": { StatusBadge: "StatusBadge" },
    "../lib/session": {
      useSession: (fn) => fn({ user: { id: "user-a" } }),
      errorText: () => "error",
      api: {
        get: async (url, options) => {
          requests.push({ url, ...options });
          return { data };
        },
      },
    },
    "../lib/organizations": {
      ...orgs,
      useOrganization: (fn) => fn({ organization }),
    },
    "../lib/preferences": { usePreferences: (fn) => fn({ locale: "en" }) },
    "../lib/i18n": { useT: () => (x) => x },
  });
  return { RelatedBookings, configs, requests, destinations, guarded, data };
}
function nodes(n) {
  return !n || typeof n !== "object"
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [n, ...nodes(n.props?.children)];
}
test("related bookings require VIEW_BOOKINGS even when customer data is visible", () => {
  const f = fixture(false);
  assert.equal(f.RelatedBookings({ customerId: "customer-a" }), null);
  assert.equal(f.configs[0].enabled, false);
});
test("customer and enrollment history use exact filters, actor cache keys and booking destinations", async () => {
  for (const props of [
    { customerId: "customer-a" },
    { enrollmentId: "enrollment-a" },
  ]) {
    const f = fixture(true),
      tree = f.RelatedBookings(props),
      q = f.configs[0];
    assert.deepEqual([...q.queryKey].slice(0, 3), ["org", "org-a", "user-a"]);
    await q.queryFn({ signal: undefined });
    const request = f.requests[0];
    assert.equal(request.url, "/orgs/org-a/bookings");
    assert.equal(request.params.customer_id, props.customerId);
    assert.equal(request.params.class_enrollment_id, props.enrollmentId);
    assert.equal(request.params.pageSize, props.customerId ? 20 : 10);
    nodes(tree)
      .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Open booking details")
      .props.onPress();
    assert.equal(f.destinations[0].pathname, "/booking/[id]");
    assert.equal(f.destinations[0].params.id, "booking-a");
  }
});
test("an unfiltered history component never requests all organization bookings", () => {
  const f = fixture(true);
  assert.equal(f.RelatedBookings({}), null);
  assert.equal(f.configs[0].enabled, false);
});

test("customer history offers creation and linked rebooking only with creation permissions", () => {
  for (const creation of [false, true]) {
    const f = fixture(true, creation);
    const rows = nodes(f.RelatedBookings({ customerId: "customer-a" }));
    const add = rows.find(
      (n) => n.type === "Button" && n.props.label === "Add booking",
    );
    const again = rows.find(
      (n) => n.type === "Button" && n.props.label === "Next visit",
    );
    assert.equal(!!add, creation);
    assert.equal(!!again, creation);
    if (creation) {
      add.props.onPress();
      again.props.onPress();
      assert.equal(f.destinations[0].pathname, "/booking/new");
      assert.equal(f.destinations[0].params.customer, "customer-a");
      assert.equal(f.destinations[1].params.rebook, "booking-a");
    }
  }
  const f = fixture(true, true);
  assert.equal(
    nodes(f.RelatedBookings({ enrollmentId: "enrollment-a" })).some(
      (n) => n.props?.label === "Add booking",
    ),
    false,
  );
});

test("booking rows show the recorded currency total and guard all navigation while customer edits exist", () => {
  const f = fixture(true, true, true);
  const tree = f.RelatedBookings({ customerId: "customer-a" });
  assert.ok(nodes(tree).some(n => n.props?.children === "$123.45"));
  const actions = nodes(tree).filter(n => ["Button", "Pressable"].includes(n.type));
  for (const button of actions) button.props.onPress();
  assert.equal(f.destinations.length, 0);
  assert.equal(f.guarded.length, 3);
  f.guarded.at(-1)();
  assert.equal(f.destinations[0].params.id, "booking-a");
});
test("class visits cannot be copied into an appointment and completed visits show Book again", () => {
  const f = fixture(true, true);
  f.data.items[0].class_session_id = "class";
  assert.equal(nodes(f.RelatedBookings({customerId:"customer-a"})).some(n=>n.props?.label === "Next visit"),false);
  f.data.items[0].class_session_id = null;
  f.data.items[0].status = "COMPLETED";
  assert.ok(nodes(f.RelatedBookings({customerId:"customer-a"})).some(n=>n.props?.label === "Book again"));
});

test("customer history supplies the confirmed total to detailed pagination, including a single page", () => {
  const f = fixture(true);
  for (const total of [1, 41]) {
    f.data.total = total;
    const pagination = nodes(f.RelatedBookings({ customerId: "customer-a" })).find(n => n.type === "Pagination");
    assert.equal(pagination.props.total, total);
    assert.equal(pagination.props.pageSize, 20);
    assert.equal(pagination.props.alwaysShow, true);
  }
});
