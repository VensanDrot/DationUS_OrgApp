import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps = {}, expose = "") {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText + expose,
    {
      exports,
      require: (k) => { if (k.endsWith('/usePaginatedQuery')) return paginatedQueryMock(deps);
        if (k.endsWith("/SheetPresence")) return { SheetPresence: "SheetPresence", SheetPresenceContext: {} };
        assert.ok(k in deps, k);
        return deps[k];
       },
      Intl,
      Date,
      Error,
    },
  );
  return exports;
}
const jsx = (type, props) => ({ type, props });
const nodes = (x) =>
  !x
    ? []
    : Array.isArray(x)
      ? x.flatMap(nodes)
      : typeof x === "object"
        ? [x, ...nodes(x.props?.children)]
        : [x];
const find = (tree, type, label) =>
  nodes(tree).find(
    (n) => n.type === type && (!label || n.props.label === label),
  );
const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
function hooks(initials = []) {
  let cursor = 0;
  const cells = [],
    effects = [],
    cleanups = [];
  const react = {
    useState(initial) {
      const n = cursor++;
      cells[n] ??= {
        value:
          n < initials.length
            ? initials[n]
            : typeof initial === "function"
              ? initial()
              : initial,
      };
      return [
        cells[n].value,
        (v) => {
          cells[n].value = typeof v === "function" ? v(cells[n].value) : v;
        },
      ];
    },
    useRef(initial) {
      const n = cursor++;
      cells[n] ??= { current: initial };
      return cells[n];
    },
    useEffect(fn, deps) {
      const n = cursor++,
        old = cells[n];
      if (!old || deps.some((x, i) => x !== old.deps[i])) {
        cells[n] = { deps };
        effects.push(fn);
      }
    },
  };
  return {
    react,
    unmount: () => cleanups.splice(0).forEach(cleanup => cleanup()),
    render(fn) {
      cursor = 0;
      const tree = fn();
      effects.splice(0).forEach((f) => {
        const cleanup = f();
        if (typeof cleanup === "function") cleanups.push(cleanup);
      });
      return tree;
    },
  };
}
const identity = load("src/lib/rebooking.ts");
const money = load("src/lib/money.ts");
const source = {
  id: "original",
  status: "COMPLETED",
  class_session_id: null,
  customer: { id: "customer", first_name: "Jane", last_name: "Doe" },
  branch_id: "branch",
  branch_name_snapshot: "Main",
  branch_timezone_snapshot: "America/New_York",
  service_id: "service",
  service_name_snapshot: "Cut",
  worker_id: "worker",
  worker_name_snapshot: "Sam",
  addons: [],
  history: [],
  currency: "USD",
  price_cents: 100,
  paid_cents: 100,
  deposit_cents: 50,
};
function common(h) {
  const org = { id: "org" },
    user = { id: "user" };
  const useSession = (fn) => fn({ user });
  useSession.getState = () => ({ user });
  const useOrganization = (fn) => fn({ organization: org });
  useOrganization.getState = () => ({ organization: org, mode: "management" });
  return {
    react: h.react,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "../lib/organizations": { permits: () => true, useOrganization },
    "../lib/session": { useSession, api: {}, errorText: (e) => e.message },
    "../lib/i18n": { useT: () => (x) => x, translate: (x) => x },
    "../lib/preferences": { usePreferences: (f) => f({ locale: "en" }) },
    "../hooks/useWorkspaceAction": {
      useWorkspaceAction: () => ({ org, allowed: true }),
    },
    "./ui": Object.fromEntries(
      ["Card", "Label", "Muted", "Button"].map((x) => [x, x]),
    ),
    "./Sheet": { Sheet: "Sheet" },
    "./Field": { Field: "Field" },
    "./WorkflowControls": {
      CheckField: "CheckField",
      OptionPicker: "OptionPicker",
    },
    "./ListControls": { Pagination: "Pagination" },
    "./ActionFeedback": { ActionFeedback: "ActionFeedback" },
    "./CardBrandIcon": { CardBrandIcon: "CardBrandIcon" },
    "react-native": { View: "View" },
    "./bookings/BookingPanels": { BookingTimeline: "BookingTimeline" },
  };
}
test("booking extras show resolved API rows without is_active and exclude existing extras", () => {
  const h = hooks([true]),
    deps = common(h),
    extra = {
      id: "extra",
      name: "Extra",
      price_cents: 1500,
      duration_minutes: 15,
      currency: "USD",
      price_source: "WORKER",
      duration_source: "BASE",
    };
  deps["@tanstack/react-query"] = {
    useQuery: () => ({
      data: [extra, { ...extra, id: "existing", name: "Existing" }],
    }),
  };
  deps["lucide-react-native"] = { Plus: "Plus" };
  deps["../design/theme"] = { fonts: {}, useTheme: () => ({ colors: {} }) };
  deps["./LoadingState"] = { LoadingState: "LoadingState" };
  const { BookingExtras } = load("src/components/BookingExtras.tsx", deps);
  const tree = h.render(() =>
    BookingExtras({
      booking: {
        ...source,
        addons: [
          {
            id: "a",
            service_addon_id: "existing",
            price_cents: 1500,
            duration_minutes: 15,
          },
        ],
        history: [],
      },
    }),
  );
  assert.ok(find(tree, "CheckField", "Extra · 15 minutes · $15.00"));
  assert.equal(
    find(tree, "CheckField", "Existing · 15 minutes · $15.00"),
    undefined,
  );
});
for (const mode of ["charge", "refund"])
  test(`${mode} failures are visible inside the active sheet`, () => {
    const h = hooks([mode]),
      deps = common(h),
      message = "Payment was refused";
    deps["@tanstack/react-query"] = {
      useQuery: () => ({
        data: {
          items: [],
          summary: { paidCents: 0, paymentStatus: "UNPAID" },
          cancellation_fee_summary: { paidCents: 0, paymentStatus: "UNPAID" },
          subtotal_cents: 100,
          tax_cents: 0,
          tip_cents: 0,
          customer_fee_cents: 0,
          total_cents: 100,
        },
      }),
    };
    deps["../hooks/useDurablePayment"] = {
      useDurablePayment: () => ({
        ready: true,
        pending: null,
        busy: false,
        error: message,
      }),
    };
    deps["../lib/money"] = money;
    deps["../lib/cashCollection"] = load("src/lib/cashCollection.ts");
    deps["../lib/refundValidation"] = load("src/lib/refundValidation.ts");
    deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
    const { BookingFinancialActions } = load(
      "src/components/BookingFinancialActions.tsx",
      deps,
    );
    const tree = h.render(() =>
      BookingFinancialActions({
        booking: { ...source, customer: { cards: [] } },
        disabled: false,
        onBusyChange: () => {},
      }),
    );
    assert.ok(nodes(find(tree, "Sheet")).includes(message));
  });
function rebookFixture({
  saved = null,
  sourceError = null,
  sourceBooking = source,
  rebookId = "original",
  customerId,
  customerError = null,
  initialBranchId,
  initialDate,
  branchData,
} = {}) {
  const h = hooks(),
    c = common(h),
    deps = {},
    posts = [],
    routes = [];
  let stored = saved, dirty = null, leaveRequests = 0;
  for (const k of ["session", "organizations", "i18n", "preferences"])
    deps["../../lib/" + k] = c["../lib/" + k];
  deps["react-native"]={View:"View"};
  deps["lucide-react-native"]={ArrowLeft:"ArrowLeft",Plus:"Plus"};
  deps["../../design/theme"]={useTheme:()=>({colors:{}})};
  deps["../../components/PageElements"]={PageHeader:"PageHeader"};
  deps["../../components/ScreenFooter"]={ScreenFooter:"ScreenFooter"};
  deps["../../lib/unsavedChanges"]={requestLeave:()=>{leaveRequests++;}};
  deps["../../lib/bookingCalendar"]=load("src/lib/bookingCalendar.ts");
  deps.react = h.react;
  deps["react/jsx-runtime"] = c["react/jsx-runtime"];
  deps["../../lib/session"].api = {
    post: async (url, body) => {
      posts.push({ url, body });
      return { data: { id: "created", total_cents: 2000 } };
    },
  };
  deps["../../lib/rebooking"] = identity;
  deps["../../lib/money"] = money;
  deps["../../lib/validationError"] = { LocalValidationError: Error };
  deps["../../lib/customerForm"] = load("src/lib/customerForm.ts");
  deps["../../hooks/useUnsavedChanges"] = { useUnsavedChanges: value => { dirty = value; } };
  deps["expo-router"] = {
    router: { replace: (r) => routes.push(r), canGoBack: () => false },
    useLocalSearchParams: () => ({ rebook: "original" }),
  };
  deps["expo-crypto"] = { randomUUID: () => "new-key" };
  deps["expo-secure-store"] = {
    getItemAsync: async () => stored,
    setItemAsync: async (_, v) => {
      stored = v;
    },
    deleteItemAsync: async () => {
      stored = null;
    },
  };
  deps.axios = { isAxiosError: () => false };
  deps["date-fns"] = { format: () => "2026-10-12" };
  const availability = {
    timezone: "America/New_York",
    workers: [{ id: "worker", status: "AVAILABLE", slots_count: 1 }],
    slots: [
      {
        starts_at: "2026-10-12T14:00:00Z",
        worker: { id: "worker" },
        price_cents: 2000,
        currency: "USD",
      },
    ],
  };
  deps["@tanstack/react-query"] = {
    useQueryClient: () => ({ invalidateQueries: async () => {} }),
    useQuery: (o) =>
      o.queryKey.includes("booking-branch") ? {data:branchData} : o.queryKey.includes("rebook-source")
        ? {
            data: sourceError ? undefined : sourceBooking,
            error: sourceError,
            refetch: async () => {},
          }
        : o.queryKey.includes("booking-customer")
          ? {
              data: customerError
                ? undefined
                : { id: customerId, first_name: "Alex", last_name: "Customer" },
              error: customerError,
              refetch: async () => {},
            }
          : o.queryKey.includes("availability")
            ? {
                data: availability,
                dataUpdatedAt: 1,
                isFetching: false,
                isError: false,
              }
            : { data: [] },
  };
  for (const [path, names] of Object.entries({
    ui: ["Screen", "Title", "Card", "Label", "Muted", "Button"],
    Field: ["Field"],
    Choice: ["Choice"],
    DateField: ["DateField"],
    BookingCustomerSheet: ["BookingCustomerSheet"],
    WorkflowControls: ["CheckField", "OptionPicker"],
    OrganizationGate: ["OrganizationGate"],
  }))
    deps["../../components/" + path] = Object.fromEntries(
      names.map((x) => [x, x]),
    );
  const { TestNewBooking } = load(
    "src/app/booking/new.tsx",
    deps,
    "\nexports.TestNewBooking=NewBooking;",
  );
  return {
    posts,
    routes,
    deps,
    render: () => h.render(() => TestNewBooking({ rebookId, customerId, initialBranchId, initialDate })),
    get dirty() { return dirty; },
    get leaveRequests() { return leaveRequests; },
    get stored() {
      return stored;
    },
  };
}
test("rebooking prefills identities, requires a new slot and sends a fresh linked request", async () => {
  const f = rebookFixture();
  f.render();
  await flush();
  f.render();
  let tree = f.render();
  for (const [label, id] of [
    ["Customer", "customer"],
    ["Branch", "branch"],
    ["Service", "service"],
    ["Worker", "worker"],
  ])
    assert.equal(find(tree, "Choice", label).props.value.id, id);
  assert.equal(find(tree, "Choice", "Customer").props.disabled, true);
  assert.equal(find(tree, "Choice", "Available time").props.value, null);
  assert.equal(find(tree, "Button", "Create booking").props.disabled, true);
  find(tree, "Choice", "Available time").props.onChange({
    id: "2026-10-12T14:00:00Z",
    label: "10:00",
  });
  tree = f.render();
  find(tree, "CheckField", "I confirm the details above.").props.onChange(true);
  tree = f.render();
  assert.equal(
    Boolean(find(tree, "Button", "Create booking").props.disabled),
    false,
  );
  find(tree, "Button", "Create booking").props.onPress();
  await flush();
  const body = f.posts[0].body;
  assert.equal(body.rebooked_from_booking_id, "original");
  assert.equal(body.customer_id, "customer");
  assert.equal(body.creation_idempotency_key, "new-key");
  assert.equal(body.starts_at, "2026-10-12T14:00:00Z");
  assert.equal(body.record_payment, false);
  assert.equal(body.payment_timing, "PAY_ON_COMPLETION");
  assert.equal(body.deposit_cents, null);
  assert.equal("paid_cents" in body, false);
  assert.equal("price_cents" in body, false);
  assert.equal(body.addon_ids.length, 0);
  assert.equal(f.stored, null);
});
test("failed source lookup cannot open a blank unlinked booking form", async () => {
  const f = rebookFixture({
    sourceError: new Error("Original booking not found"),
  });
  f.render();
  await flush();
  const tree = f.render();
  assert.ok(nodes(tree).includes("Original booking not found"));
  assert.ok(find(tree, "Button", "Retry"));
  assert.equal(find(tree, "Choice", "Customer"), undefined);
  assert.equal(f.posts.length, 0);
});
test("rebooking entry recovers an existing persisted request without replacing its source or key", async () => {
  const original = {
    customer_id: "prior-customer",
    rebooked_from_booking_id: "prior-booking",
    creation_idempotency_key: "prior-key",
    payment_timing: "PAY_ON_COMPLETION",
  };
  const f = rebookFixture({
    saved: JSON.stringify(original),
    sourceError: new Error("not found"),
  });
  f.render();
  await flush();
  const tree = f.render();
  assert.equal(find(tree, "Choice", "Customer"), undefined);
  find(tree, "Button", "Retry same request").props.onPress();
  await flush();
  assert.equal(JSON.stringify(f.posts[0].body), JSON.stringify(original));
});
test("a removed customer or class session cannot be copied into the appointment form", () => {
  assert.equal(identity.rebookingChoices({ ...source, customer: null }), null);
  assert.equal(
    identity.rebookingChoices({ ...source, class_session_id: "session" }),
    null,
  );
});

test("booking detail exposes permission-gated rebooking and links both visits", () => {
  for (const status of ["CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]) {
    const h = hooks(),
      c = common(h),
      deps = {},
      navigation = [];
    for (const key of ["session", "organizations", "i18n"])
      deps["../../lib/" + key] = c["../lib/" + key];
    deps.react = h.react;
    deps.axios = { isAxiosError: e => !!e?.isAxiosError };
    deps["../../lib/rebooking"] = identity;
    deps["react/jsx-runtime"] = c["react/jsx-runtime"];
    deps["expo-router"] = {
      Redirect: "Redirect",
      useLocalSearchParams: () => ({ id: "original" }),
      router: { push: (v) => navigation.push(v) },
    };
    deps["react-native"] = {
      View: "View",
      Pressable: "Pressable",
      useWindowDimensions: () => ({ width: 390 }),
    };
    deps["lucide-react-native"] = {
      ArrowLeft: "ArrowLeft",
      RefreshCw: "RefreshCw",
    };
    deps["../../design/theme"] = { useTheme: () => ({ colors: {} }) };
    deps["@tanstack/react-query"] = {
      useQuery: () => ({
        data: {
          ...source,
          status,
          payment_timing: "PREPAID",
          payment_status: "UNPAID",
          customer_name_snapshot: "Jane Doe",
          cancellation_fee_cents: 0,
          deposit_retained_cents: 0,
          starts_at: "2026-10-09T15:00:00Z",
          ends_at: "2026-10-09T16:00:00Z",
          created_at: "2026-10-08T15:00:00Z",
          source: "STAFF",
          rebooked_from: { id: "previous", starts_at: "2026-10-01T15:00:00Z" },
          rebookings: [{ id: "next", starts_at: "2026-11-01T15:00:00Z" }],
        },
      }),
    };
    for (const [path, names] of Object.entries({
      ui: ["Screen", "Title", "Label", "Card", "Button"],
      BookingExtras: ["BookingExtras", "BookingIntake"],
      Payments: ["Payments"],
      "bookings/ManagementPaymentRequests": ["ManagementPaymentRequests"],
      LoadingState: ["LoadingState"],
      "bookings/BookingSummary": ["BookingSummary", "BookingPaymentSummary"],
      "bookings/BookingManagement": ["BookingManagement"],
    }))
      deps["../../components/" + path] = Object.fromEntries(
        names.map((x) => [x, x]),
      );
    const panels = load("src/components/bookings/BookingPanels.tsx", {
      "../../lib/bookingHistory": load("src/lib/bookingHistory.ts", {}),
      react: h.react,
      "react/jsx-runtime": c["react/jsx-runtime"],
      "react-native": deps["react-native"],
      "expo-router": deps["expo-router"],
      "lucide-react-native": new Proxy({}, { get: (_, k) => k }),
      "../ui": c["./ui"],
      "../StatusBadge": { StatusBadge: "StatusBadge" },
      "../../design/theme": { useTheme: () => ({ colors: {} }), fonts: {} },
      "../../lib/i18n": c["../lib/i18n"],
      "../../lib/preferences": c["../lib/preferences"],
    });
    deps["../../components/bookings/BookingPanels"] = panels;
    function render(node) {
      if (Array.isArray(node)) return node.map(render);
      if (!node?.props) return node;
      if (typeof node.type === "function") return render(node.type(node.props));
      return {
        ...node,
        props: { ...node.props, children: render(node.props.children) },
      };
    }
    const Page = load("src/app/booking/[id].tsx", deps).default;
    const tree = h.render(() => render(Page())),
      label = status === "CONFIRMED" ? "Schedule next visit" : "Book again";
    find(tree, "Button", label).props.onPress();
    assert.equal(navigation[0].pathname, "/booking/new");
    assert.equal(navigation[0].params.rebook, "original");
    nodes(tree)
      .find(
        (n) => n.type === "Button" && n.props.label.startsWith("Booked from"),
      )
      .props.onPress();
    assert.equal(navigation[1].params.id, "previous");
    nodes(tree)
      .find(
        (n) => n.type === "Button" && n.props.label.startsWith("Next visit"),
      )
      .props.onPress();
    assert.equal(navigation[2].params.id, "next");
    find(tree, "Button", "Open customer").props.onPress();
    assert.equal(navigation[3].pathname, "/record/[kind]/[id]");
    assert.equal(navigation[3].params.kind, "customers");
    assert.ok(
      nodes(tree).some((n) => n.type === "Payments" && n.props.embedded),
    );
    const content = nodes(tree).find((node) => node.type === "View" && node.props.collapsable === false);
    const ancestor = {};
    content.props.ref.current = ancestor;
    const payment = nodes(tree).find((node) => node.type === "Payments");
    payment.props.onRevealAction({ measureLayout: (relative, success) => {
      assert.equal(relative, ancestor);
      success(0, 640);
    }});
    const revealed = h.render(() => render(Page()));
    assert.equal(find(revealed, "Screen").props.scrollTarget.y, 628);
    let late;
    payment.props.onRevealAction({ measureLayout: (_relative, success) => { late = success; } });
    content.props.ref.current = null;
    late(0, 999);
    assert.equal(find(h.render(() => render(Page())), "Screen").props.scrollTarget.y, 628);
    const originalQuery = deps["@tanstack/react-query"].useQuery;
    let retried = 0;
    for (const readStatus of [401,403,404,503]) {
      deps["@tanstack/react-query"].useQuery = () => ({...originalQuery(),isError:true,error:{isAxiosError:true,response:{status:readStatus}},refetch:()=>{retried++}});
      const failed = h.render(()=>render(Page()));
      if (readStatus === 503) {
        assert.equal(find(failed,"BookingExtras").props.bookingBlocked,true);
        assert.equal(find(failed,"BookingManagement").props.loadError,true);
      } else {
        assert.equal(find(failed,"Payments"),undefined);
        assert.equal(find(failed,"BookingExtras"),undefined);
        assert.equal(nodes(failed).includes("Jane Doe"),false);
      }
      find(failed,"Button","Refresh").props.onPress();
    }
    assert.equal(retried,4);
    deps["@tanstack/react-query"].useQuery = originalQuery;
    assert.ok(find(h.render(()=>render(Page())),"Payments"));
    deps["../../lib/organizations"].permits = (_, permissions) =>
      !permissions.includes("CREATE_BOOKING");
    assert.equal(
      find(
        h.render(() => render(Page())),
        "Button",
        label,
      ),
      undefined,
    );
  }
});

test("customer entry prefills an editable customer and does not reset later edits", async () => {
  const f = rebookFixture({ rebookId: null, customerId: "selected-customer" });
  f.render();
  await flush();
  f.render();
  let tree = f.render();
  const field = find(tree, "Choice", "Customer");
  assert.equal(field.props.value.id, "selected-customer");
  assert.equal(Boolean(field.props.disabled), false);
  field.props.onChange({ id: "different-customer", label: "Another customer" });
  tree = f.render();
  assert.equal(
    find(tree, "Choice", "Customer").props.value.id,
    "different-customer",
  );
  assert.equal(find(tree, "Choice", "Branch").props.value, null);
  assert.equal(find(tree, "Choice", "Service").props.value, null);
});
test("failed customer lookup blocks creation instead of silently losing the preselected customer", async () => {
  const f = rebookFixture({
    rebookId: null,
    customerId: "missing",
    customerError: new Error("Customer unavailable"),
  });
  f.render();
  await flush();
  const tree = f.render();
  assert.ok(nodes(tree).includes("Customer unavailable"));
  assert.ok(find(tree, "Button", "Retry"));
  assert.equal(find(tree, "Choice", "Customer"), undefined);
  assert.equal(f.posts.length, 0);
});
test("customer entry preserves an interrupted booking and its original customer", async () => {
  const original = {
    customer_id: "prior-customer",
    creation_idempotency_key: "prior-key",
    payment_timing: "PAY_ON_COMPLETION",
  };
  const f = rebookFixture({
    rebookId: null,
    customerId: "new-customer",
    saved: JSON.stringify(original),
    customerError: new Error("Customer unavailable"),
  });
  f.render();
  await flush();
  const tree = f.render();
  find(tree, "Button", "Retry same request").props.onPress();
  await flush();
  assert.equal(JSON.stringify(f.posts[0].body), JSON.stringify(original));
});

test("new booking keeps calendar context without marking an untouched seeded branch dirty",async()=>{
 const f=rebookFixture({rebookId:null,initialBranchId:"calendar-branch",initialDate:"2026-11-03",branchData:{id:"calendar-branch",name:"Calendar branch",timezone:"America/New_York",is_active:true}});
 f.render();await flush();f.render();let tree=f.render();
 assert.equal(find(tree,"Choice","Branch").props.value.id,"calendar-branch");
 assert.equal(find(tree,"DateField","Date").props.value,"2026-11-03");
 assert.equal(f.dirty,null);
 assert.equal(find(tree,"OptionPicker","Payment").props.value,"PAY_LATER");
 find(tree,"Choice","Branch").props.onChange({id:"other",label:"Other"});
 tree=f.render();assert.equal(find(tree,"Choice","Branch").props.value.id,"other");assert.ok(f.dirty);
 tree=f.render();assert.equal(find(tree,"Choice","Branch").props.value.id,"other");
});
test("payment-only drafts are guarded on both cancel and booking navigation",async()=>{
 const f=rebookFixture({rebookId:null});f.render();await flush();let tree=f.render();
 find(tree,"OptionPicker","Payment").props.onChange("RECORD_DEPOSIT");tree=f.render();
 assert.ok(f.dirty);assert.equal(find(tree,"Button","Create booking").props.disabled,true);
 find(tree,"Button","Cancel").props.onPress();
 find(tree,"PageHeader").props.actions.props.onPress();
 assert.equal(f.leaveRequests,2);assert.deepEqual(f.routes,[]);assert.equal(f.posts.length,0);
});

test("financial actions hide unavailable charges without hiding recovery or refunds", () => {
  for (const scenario of [
    { status: "PAID", charge: false },
    { status: "REFUNDED", charge: false },
    { status: "UNPAID", charge: true },
    { status: "PAID", refundable: true, charge: false },
    { status: "PAID", pending: true, charge: false },
  ]) {
    const h = hooks(), deps = common(h);
    deps["../lib/cashCollection"] = load("src/lib/cashCollection.ts");
    deps["../lib/refundValidation"] = load("src/lib/refundValidation.ts");
    deps["../lib/money"] = money;
    deps["@tanstack/react-query"] = { useQuery: () => ({data: {
      items: scenario.refundable ? [{type:"PAYMENT",settlement_status:"SUCCEEDED",refundable_amount_cents:500}] : [],
      summary: {paidCents:scenario.status === "PAID" ? 1000 : 0,paymentStatus:scenario.status},
      cancellation_fee_summary:{paidCents:0,paymentStatus:"UNPAID"},
    }}) };
    deps["../hooks/useDurablePayment"] = {useDurablePayment:()=>({ready:true,pending:scenario.pending ? {key:"recover"} : null,busy:false})};
    deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
    const {BookingFinancialActions} = load("src/components/BookingFinancialActions.tsx",deps);
    const tree = h.render(()=>BookingFinancialActions({booking:{...source,status:"CONFIRMED",total_cents:1000,class_coverage_cents:0,customer:{cards:[{id:"card"}]}},disabled:false,onBusyChange:()=>{}}));
    assert.equal(!!find(tree,"Button","Charge saved card"),scenario.charge);
    assert.equal(!!find(tree,"Button","Manage refunds"),!!scenario.refundable);
    assert.equal(!!find(tree,"Button","Retry the same payment"),!!scenario.pending);
  }
});


function quickCustomerFixture() {
  const h = hooks(), deps = common(h), posts = [], selected = [];
  let closed = 0, handler = async () => ({ data: { id: "created" } });
  deps["../lib/session"].api = { post: async (...args) => { posts.push(args); return handler(...args); } };
  deps["@tanstack/react-query"] = { useQueryClient: () => ({ invalidateQueries: async () => {} }) };
  deps["../hooks/useUnsavedChanges"] = { useUnsavedChanges: () => {} };
  deps["./useUnsavedChanges"] = deps["../hooks/useUnsavedChanges"];
  deps["../lib/validationError"] = load("src/lib/validationError.ts");
  deps["../lib/customerForm"] = load("src/lib/customerForm.ts");
  deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
  deps["../hooks/useWorkspaceAction"] = load("src/hooks/useWorkspaceAction.ts", deps);
  const { BookingCustomerSheet } = load("src/components/BookingCustomerSheet.tsx", deps);
  const render = () => h.render(() => BookingCustomerSheet({ onClose: () => closed++, onSelect: c => selected.push(c) }));
  const field = (label, value) => find(render(), "Field", label).props.onChangeText(value);
  const press = label => find(render(), "Button", label).props.onPress();
  return { render, field, press, deps, posts, selected, unmount: h.unmount, setHandler: fn => { handler = fn; }, get closed() { return closed; } };
}
const duplicate = { response: { status: 409, data: { matches: [{ id: "existing", first_name: "Alex", last_name: "Smith", email: "alex@example.com", phone: null }] } } };
const seedQuickCustomer = f => { f.field("First name", "Alex"); f.field("Email address", "alex@example.com"); };

test("booking quick customer validates contacts locally and selects successful creation", async () => {
  const f = quickCustomerFixture();
  f.field("First name", "Alex");
  f.press("Add customer"); await flush();
  assert.equal(f.posts.length, 0);
  assert.equal(find(f.render(), "ActionFeedback").props.action.error, "Provide at least one email or phone number.");
  f.field("Email address", "invalid"); f.press("Add customer"); await flush();
  assert.equal(f.posts.length, 0);
  assert.equal(find(f.render(), "ActionFeedback").props.action.uncertain, false);
  f.field("Email address", " alex@example.com "); f.press("Add customer"); await flush();
  assert.equal(f.posts[0][1].emails[0].email, "alex@example.com");
  assert.equal(f.posts[0][1].send_invite, false);
  assert.equal(f.selected[0].label, "Alex");
  assert.equal(f.closed, 1);
});

test("quick customer invite starts unchecked, requires email and is explicitly opt-in", async () => {
  const f = quickCustomerFixture();
  let invite = find(f.render(), "CheckField", "Email them an invitation now");
  assert.equal(invite.props.value, false); assert.equal(invite.props.disabled, true);
  seedQuickCustomer(f);
  invite = find(f.render(), "CheckField", "Email them an invitation now");
  assert.equal(invite.props.value, false); assert.equal(invite.props.disabled, false);
  invite.props.onChange(true); f.press("Add customer"); await flush();
  assert.equal(f.posts[0][1].send_invite, true);
  const noEmail = quickCustomerFixture(); seedQuickCustomer(noEmail);
  find(noEmail.render(), "CheckField", "Email them an invitation now").props.onChange(true);
  noEmail.field("Email address", ""); noEmail.field("Phone number", "1234567890");
  noEmail.press("Add customer"); await flush();
  assert.equal(noEmail.posts[0][1].send_invite, false);
});

test("duplicate response offers selection without a second write and preserves editable draft", async () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f); f.setHandler(async () => { throw duplicate; });
  f.press("Add customer"); await flush();
  assert.equal(find(f.render(), "Field", "First name").props.value, "Alex");
  f.press("Alex Smith · alex@example.com");
  assert.equal(f.selected[0].id, "existing"); assert.equal(f.posts.length, 1); assert.equal(f.closed, 1);
});

test("create anyway only forces the explicit retry after backend duplicate matches", async () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f); f.setHandler(async () => { throw duplicate; });
  f.press("Add customer"); await flush();
  assert.equal(f.posts[0][2].params, undefined);
  f.setHandler(async () => ({ data: { id: "separate" } }));
  f.press("Create anyway"); await flush();
  assert.equal(f.posts[1][2].params.force, true);
  assert.equal(f.selected[0].id, "separate");
  const edited = quickCustomerFixture(); seedQuickCustomer(edited); edited.setHandler(async () => { throw duplicate; });
  edited.press("Add customer"); await flush(); edited.field("Email address", "different@example.com");
  assert.equal(find(edited.render(), "Button", "Create anyway"), undefined);
});

for (const transition of ["mode", "permission", "organization", "user"]) {
  test(`quick customer ignores completion after ${transition} changes`, async () => {
    const f = quickCustomerFixture(); seedQuickCustomer(f);
    let resolve; f.setHandler(() => new Promise(r => { resolve = r; }));
    f.press("Add customer");
    const orgs = f.deps["../lib/organizations"];
    if (transition === "permission") orgs.permits = () => false;
    if (transition === "mode") orgs.useOrganization.getState = () => ({ organization: { id: "org" }, mode: "worker" });
    if (transition === "organization") orgs.useOrganization.getState = () => ({ organization: { id: "other" }, mode: "management" });
    if (transition === "user") f.deps["../lib/session"].useSession.getState = () => ({ user: { id: "other" } });
    resolve({ data: { id: "created-customer" } }); await flush();
    assert.equal(f.selected.length, 0); assert.equal(f.closed, 0);
  });
}

test("quick customer blocks double submit and dismissal during writes; uncertain writes cannot replay", async () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f);
  let reject; f.setHandler(() => new Promise((_, r) => { reject = r; }));
  f.press("Add customer"); f.press("Add customer"); f.press("Cancel");
  assert.equal(f.posts.length, 1); assert.equal(f.closed, 0);
  assert.equal(find(f.render(), "Sheet").props.busy, true);
  reject(new Error("Network failed")); await flush();
  assert.equal(find(f.render(), "ActionFeedback").props.action.uncertain, true);
  f.press("Add customer"); assert.equal(f.posts.length, 1);
});

test("quick customer Cancel keeps the draft until explicit discard", () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f); f.press("Cancel");
  assert.equal(f.closed, 0); f.press("Keep editing");
  assert.equal(find(f.render(), "Field", "First name").props.value, "Alex");
  f.press("Cancel"); f.press("Discard changes"); assert.equal(f.closed, 1);
});

for (const sendInvite of [false, true]) test(`full customer editor preserves explicit invitation consent (${sendInvite}) through duplicate confirmation`, async () => {
  const h = hooks(), deps = common(h), posts = [];
  deps["../lib/customerForm"] = load("src/lib/customerForm.ts");
  deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
  deps["../hooks/useUnsavedChanges"] = { useUnsavedChanges: () => {} };
  deps["../hooks/useCustomerDuplicateCheck"] = { useCustomerDuplicateCheck: () => ({ matches: [] }) };
  deps["../lib/toast"] = { showSuccess: () => {} };
  deps["expo-router"] = { router: { replace: () => {}, push: () => {} } };
  deps["@tanstack/react-query"] = { useQueryClient: () => ({ invalidateQueries: async () => {} }) };
  deps["../lib/session"].api = { post: async (...args) => {
    posts.push(args);
    if (posts.length === 1) throw duplicate;
    return { data: { id: "separate" } };
  } };
  for (const name of ["CustomerContactRows", "ScreenFooter", "ResponsiveFields", "Choice", "ToggleField", "LoadingState"])
    deps["./" + name] = { [name]: name };
  deps["./ListControls"] = { BackButton: "BackButton" };
  deps["./PageElements"] = { PageHeader: "PageHeader", ErrorState: "ErrorState" };
  deps["./ui"].Screen = "Screen";
  deps.axios = { isAxiosError: error => !!error?.isAxiosError };
  const { TestForm } = load("src/components/CustomerEditor.tsx", deps, "\nexports.TestForm=Form;");
  const render = () => h.render(() => TestForm({}));
  find(render(), "Field", "First name").props.onChangeText("Alex");
  nodes(render()).find(n => n.type === "CustomerContactRows" && n.props.kind === "emails").props.onChange([{ value: "alex@example.com", label: "", primary: true }]);
  const invitation = find(render(), "ToggleField", "Email them an invitation now");
  assert.equal(invitation.props.value, false);
  if (sendInvite) invitation.props.onChange(true);
  find(render(), "Button", sendInvite ? "Add customer and send invitation" : "Add customer").props.onPress(); await flush();
  assert.equal(posts[0][1].send_invite, sendInvite);
  assert.equal(posts[0][2].params, undefined);
  assert.equal(nodes(find(render(), "ScreenFooter")).some(n => n.props?.accessibilityRole === "alert"), false);
  find(render(), "Button", "Create anyway").props.onPress(); await flush();
  assert.equal(posts[1][2].params.force, true);
  assert.equal(posts[1][1].send_invite, sendInvite);
});

test("duplicate selection refuses a changed workspace permission", async () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f); f.setHandler(async () => { throw duplicate; });
  f.press("Add customer"); await flush();
  const select = find(f.render(), "Button", "Alex Smith · alex@example.com").props.onPress;
  f.deps["../lib/organizations"].permits = () => false;
  select(); assert.equal(f.selected.length, 0); assert.equal(f.closed, 0);
});

test("booking quick customer selection returns to the same booking draft", async () => {
  const f = rebookFixture({ rebookId: null }); f.render(); await flush();
  find(f.render(), "Button", "New customer").props.onPress();
  const sheet = find(f.render(), "BookingCustomerSheet");
  sheet.props.onSelect({ id: "selected", label: "Alex Smith" }); sheet.props.onClose();
  assert.equal(find(f.render(), "BookingCustomerSheet"), undefined);
  assert.equal(find(f.render(), "Choice", "Customer").props.value.id, "selected");
  assert.equal(f.posts.length, 0);
});


test("quick customer ignores a successful response after unmount", async () => {
  const f = quickCustomerFixture(); seedQuickCustomer(f);
  assert.equal(find(f.render(), "Button", "Cancel").props.variant, "outline");
  let resolve; f.setHandler(() => new Promise(r => { resolve = r; }));
  f.press("Add customer"); f.unmount();
  resolve({ data: { id: "created-after-leaving" } }); await flush();
  assert.equal(f.selected.length, 0); assert.equal(f.closed, 0);
});

test("full customer duplicate dismissal is scoped to the current identity", async () => {
  const h = hooks(), deps = common(h), posts = [];
  deps["../lib/customerForm"] = load("src/lib/customerForm.ts");
  deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
  deps["../hooks/useUnsavedChanges"] = { useUnsavedChanges: () => {} };
  deps["../hooks/useCustomerDuplicateCheck"] = { useCustomerDuplicateCheck: () => ({ matches: [{ id: "existing", first_name: "Alex", last_name: "Smith" }] }) };
  deps["../lib/toast"] = { showSuccess: () => {} };
  deps["expo-router"] = { router: { replace: () => {}, push: () => {} } };
  deps["@tanstack/react-query"] = { useQueryClient: () => ({ invalidateQueries: async () => {} }) };
  deps["../lib/session"].api = { post: async (...args) => {
    posts.push(args);
    if (posts.length === 1) throw duplicate;
    return { data: { id: "separate" } };
  } };
  for (const name of ["CustomerContactRows", "ScreenFooter", "ResponsiveFields", "Choice", "ToggleField", "LoadingState"])
    deps["./" + name] = { [name]: name };
  deps["./ListControls"] = { BackButton: "BackButton" };
  deps["./PageElements"] = { PageHeader: "PageHeader", ErrorState: "ErrorState" };
  deps["./ui"].Screen = "Screen";
  deps.axios = { isAxiosError: error => !!error?.isAxiosError };
  const { TestForm } = load("src/components/CustomerEditor.tsx", deps, "\nexports.TestForm=Form;");
  const render = () => h.render(() => TestForm({}));
  find(render(), "Field", "First name").props.onChangeText("Alex");
  nodes(render()).find(n => n.type === "CustomerContactRows" && n.props.kind === "emails").props.onChange([{ value: "alex@example.com", label: "", primary: true }]);
  find(render(), "Button", "This is a different person").props.onPress();
  assert.equal(find(render(), "Button", "This is a different person"), undefined);
  find(render(), "Field", "Notes").props.onChangeText("Only a note");
  assert.equal(find(render(), "Button", "This is a different person"), undefined);
  find(render(), "Field", "First name").props.onChangeText("Another customer");
  assert.ok(find(render(), "Button", "This is a different person"));
  assert.equal(posts.length, 0);
});

test("full customer editor keeps ambiguous recovery in its footer and blocks replay", async () => {
  const h = hooks(), deps = common(h), posts = [];
  deps["../lib/customerForm"] = load("src/lib/customerForm.ts");
  deps["../design/theme"] = { useTheme: () => ({ colors: { danger: "red" } }) };
  deps["../hooks/useUnsavedChanges"] = { useUnsavedChanges: () => {} };
  deps["../hooks/useCustomerDuplicateCheck"] = { useCustomerDuplicateCheck: () => ({ matches: [] }) };
  deps["../lib/toast"] = { showSuccess: () => {} };
  deps["expo-router"] = { router: { replace: () => {}, push: () => {} } };
  deps["@tanstack/react-query"] = { useQueryClient: () => ({ invalidateQueries: async () => {} }) };
  deps["../lib/session"].api = { post: async (...args) => {
    posts.push(args);
    throw new Error("Network failed");
  } };
  for (const name of ["CustomerContactRows", "ScreenFooter", "ResponsiveFields", "Choice", "ToggleField", "LoadingState"])
    deps["./" + name] = { [name]: name };
  deps["./ListControls"] = { BackButton: "BackButton" };
  deps["./PageElements"] = { PageHeader: "PageHeader", ErrorState: "ErrorState" };
  deps["./ui"].Screen = "Screen";
  deps.axios = { isAxiosError: error => !!error?.isAxiosError };
  const { TestForm } = load("src/components/CustomerEditor.tsx", deps, "\nexports.TestForm=Form;");
  const render = () => h.render(() => TestForm({}));
  find(render(), "Field", "First name").props.onChangeText("Alex");
  nodes(render()).find(n => n.type === "CustomerContactRows" && n.props.kind === "emails").props.onChange([{ value: "alex@example.com", label: "", primary: true }]);
  find(render(), "Button", "Add customer").props.onPress(); await flush();
  const footer = find(render(), "ScreenFooter");
  assert.ok(find(footer, "Button", "Check customers"));
  assert.equal(find(footer, "Button", "Add customer"), undefined);
  assert.ok(nodes(footer).some(n => n.props?.accessibilityRole === "alert"));
  assert.equal(posts.length, 1);
});

for (const state of ["loading", "empty", "error"]) {
 test(`booking extras distinguish ${state} and offer safe recovery`, () => {
  const h=hooks([true]),deps=common(h);let retries=0;
  deps["@tanstack/react-query"]={useQuery:()=>({data:[],isPending:state==="loading",error:state==="error"?Error("offline"):null,refetch:()=>{retries++;}})};
  deps["lucide-react-native"]={Plus:"Plus"};
  deps["../design/theme"]={fonts:{},useTheme:()=>({colors:{}})};
  deps["./LoadingState"]={LoadingState:"LoadingState"};
  const {BookingExtras}=load("src/components/BookingExtras.tsx",deps);
  const tree=h.render(()=>BookingExtras({booking:{...source,addons:[],history:[]}}));
  if(state==="loading")assert.ok(find(tree,"LoadingState"));
  if(state==="empty")assert.ok(nodes(tree).includes("No other extras are currently available for this team member and location."));
  if(state==="error"){find(tree,"Button","Retry").props.onPress();assert.equal(retries,1);assert.equal(nodes(tree).includes("No other extras are currently available for this team member and location."),false);}
  assert.ok(find(tree,"Button","Cancel"));
 });
}

test('extras overrides require server rejection and reset when selection changes', async () => {
 const h=hooks([true,['extra'],'Customer requested',true,false,false]),deps=common(h),calls=[];
 const extra={id:'extra',name:'Extra',description:'Treatment details',duration_minutes:15,price_cents:1500};
 deps['../lib/i18n']={useT:()=> (text,params={})=>text.replace(/\{\{(\w+)\}\}/g,(_,key)=>String(params[key]??key))};
 deps['@tanstack/react-query']={useQuery:()=>({data:[extra]})};
 deps['lucide-react-native']={Plus:'Plus'};
 deps['../design/theme']={fonts:{},useTheme:()=>({colors:{}})};
 deps['./LoadingState']={LoadingState:'LoadingState'};
 deps['../hooks/useWorkspaceAction']={useWorkspaceAction:()=>({org:{id:'org'},allowed:true,clearError:()=>{},run:async fn=>{try{return await fn()}catch{return undefined}}})};
 deps['../lib/session'].api={post:async(path,payload)=>{calls.push(payload);throw {response:{status:409,data:{code:calls.length===1?'CLOSING_OVERRIDE_REQUIRED':'CUSTOMER_CONFLICT'}}};}};
 const {BookingExtras}=load('src/components/BookingExtras.tsx',deps);
 const render=()=>h.render(()=>BookingExtras({booking:{...source,duration_minutes:45,addons:[]}}));
 let tree=render(); assert.ok(nodes(tree).includes('Treatment details'));assert.ok(nodes(tree).includes('+15 min · 60 min total'));
 const submit=nodes(tree).filter(n=>n?.type==='Button'&&n.props.label==='Add extras').at(-1);
 submit.props.onPress();await flush();
 assert.equal(calls[0].allow_closing_override,false);assert.equal(calls[0].allow_customer_conflict,false);
 tree=render();find(tree,'Button','Add with override').props.onPress();await flush();
 assert.equal(calls[1].allow_closing_override,true);assert.equal(calls[1].allow_customer_conflict,false);
 tree=render();find(tree,'Button','Add with override').props.onPress();await flush();
 assert.equal(calls[2].allow_customer_conflict,true);assert.equal(calls[2].override_reason,'Customer requested');
 tree=render();find(tree,'CheckField','Extra · 15 minutes · $15.00').props.onChange(false);
 tree=render();assert.equal(find(tree,'Button','Add with override'),undefined);
 assert.equal(find(tree,'CheckField','I confirm these extras and the updated duration and price.').props.value,false);
});

test('extras keep the selected draft but block direct submission during parent read failure',async()=>{
 const h=hooks([true,['extra'],'Customer requested',true,false,false]),deps=common(h),calls=[];
 deps['@tanstack/react-query']={useQuery:()=>({data:[{id:'extra',name:'Extra',duration_minutes:15,price_cents:1500}]})};
 deps['lucide-react-native']={Plus:'Plus'};deps['../design/theme']={fonts:{},useTheme:()=>({colors:{danger:'red'}})};deps['./LoadingState']={LoadingState:'LoadingState'};
 deps['../hooks/useWorkspaceAction']={useWorkspaceAction:()=>({org:{id:'org'},allowed:true,clearError(){},run:async fn=>fn()})};
 deps['../lib/session'].api={post:async(_path,payload)=>{calls.push(payload);return true}};
 const {BookingExtras}=load('src/components/BookingExtras.tsx',deps);
 const render=blocked=>h.render(()=>BookingExtras({booking:{...source,duration_minutes:45,addons:[]},bookingBlocked:blocked,bookingError:blocked?'Refresh failed':undefined}));
 let tree=render(true),submit=nodes(tree).filter(n=>n?.type==='Button'&&n.props.label==='Add extras').at(-1);
 assert.equal(submit.props.disabled,true);assert.ok(nodes(tree).includes('Refresh failed'));assert.equal(find(tree,'Field','Reason for adding extras').props.value,'Customer requested');
 submit.props.onPress();await flush();assert.equal(calls.length,0);
 tree=render(false);submit=nodes(tree).filter(n=>n?.type==='Button'&&n.props.label==='Add extras').at(-1);assert.equal(submit.props.disabled,false);submit.props.onPress();await flush();
 assert.equal(calls.length,1);assert.deepEqual(Array.from(calls[0].addon_ids),['extra']);assert.equal(calls[0].reason,'Customer requested');
});

for (const mode of ['charge','refund']) test(`${mode} submission is blocked by failed financial reads and pending operations`, async()=>{
 const payment={id:'payment',type:'PAYMENT',settlement_status:'SUCCEEDED',provider:'STRIPE',method:'CARD',amount_cents:1000,refundable_amount_cents:1000,refundable_tip_cents:0,created_at:'2026-01-01'};
 const h=hooks([mode,payment,'card','5','0','QA refund',true]),deps=common(h),posts=[];
 const ledger={data:{items:[payment],summary:{paidCents:0,paymentStatus:'UNPAID'},cancellation_fee_summary:{paidCents:0,paymentStatus:'UNPAID'}},isFetching:false,error:null,refetch:async()=>{}};
 const preview={data:{subtotal_cents:1000,tax_cents:0,tip_cents:0,customer_fee_cents:0,total_cents:1000},isFetching:false,error:null,refetch:async()=>{}};
 const operation={ready:true,pending:null,busy:false,submit:async(...args)=>{posts.push(args)}};
 deps['@tanstack/react-query']={useQuery:({queryKey})=>queryKey.includes('payment-ledger')?ledger:preview};
 deps['../hooks/useDurablePayment']={useDurablePayment:()=>operation};deps['../lib/money']=money;deps['../lib/cashCollection']=load('src/lib/cashCollection.ts');deps['../lib/refundValidation']=load('src/lib/refundValidation.ts');deps['../design/theme']={useTheme:()=>({colors:{danger:'red'}})};
 const {BookingFinancialActions}=load('src/components/BookingFinancialActions.tsx',deps);
 const render=()=>h.render(()=>BookingFinancialActions({booking:{...source,status:'CONFIRMED',total_cents:1000,customer:{cards:[{id:'card'}]}},disabled:false,onBusyChange:()=>{}}));
 const label=mode==='charge'?'Charge card':'Issue refund';let tree=render();find(tree,'CheckField',mode==='charge'?'I confirm this charge to the selected saved card.':'I confirm this refund.').props.onChange(true);tree=render();assert.equal(find(tree,'Button',label).props.disabled,false);
 ledger.isFetching=true;tree=render();assert.equal(find(tree,'Button',label).props.disabled,true);find(tree,'Button',label).props.onPress();assert.equal(posts.length,0);ledger.isFetching=false;
 ledger.error=Error('Read failed');tree=render();assert.ok(nodes(find(tree,'Sheet')).includes('Read failed'));const blocked=find(tree,'Button',label);if(blocked){assert.equal(blocked.props.disabled,true);blocked.props.onPress()}assert.equal(posts.length,0);
 ledger.error=null;operation.busy=true;tree=render();assert.equal(find(tree,'Button',label).props.disabled,true);find(tree,'Button',label).props.onPress();assert.equal(posts.length,0);assert.equal(find(tree,'OptionPicker',mode==='charge'?'Card to charge':'Payment').props.disabled,true);
 if(mode==='refund')assert.equal(find(tree,'Field','Refund reason').props.editable,false);
 operation.busy=false;
 if(mode==='charge'){preview.error=Error('Preview failed');tree=render();find(tree,'Button',label).props.onPress();assert.equal(posts.length,0);preview.error=null}
 else{ledger.data.items=[{...payment,refundable_amount_cents:100}];tree=render();assert.equal(find(tree,'Button',label).props.disabled,true);find(tree,'Button',label).props.onPress();assert.equal(posts.length,0);ledger.data.items=[payment]}
 if(mode==='charge'){find(render(),'CheckField','I confirm this charge to the selected saved card.').props.onChange(true);render();preview.data={...preview.data,total_cents:1100};render();tree=render();assert.equal(find(tree,'CheckField','I confirm this charge to the selected saved card.').props.value,false);assert.equal(find(tree,'Button',label).props.disabled,true)}
 tree=render();find(tree,'CheckField',mode==='charge'?'I confirm this charge to the selected saved card.':'I confirm this refund.').props.onChange(true);tree=render();assert.equal(find(tree,'Button',label).props.disabled,false);find(tree,'Button',label).props.onPress();await flush();assert.equal(posts.length,1);
});

test('quick customer contact fields use the matching native keyboards and email casing',()=>{
 const f=quickCustomerFixture(),tree=f.render();const email=find(tree,'Field','Email address'),phone=find(tree,'Field','Phone number');assert.equal(email.props.keyboardType,'email-address');assert.equal(email.props.autoCapitalize,'none');assert.equal(phone.props.keyboardType,'phone-pad');
});
