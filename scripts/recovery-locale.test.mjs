import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(path, deps) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + path, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
        },
      },
    ).outputText,
    {
      exports,
      require: (key) => {
        if (key.endsWith("/SheetPresence")) return { SheetPresence: "SheetPresence", SheetPresenceContext: {} };
        if (!(key in deps)) throw Error(key);
        return deps[key];
      },
      Intl,
    },
  );
  return exports;
}
// Run the component's actual recovery effect across renders and locale changes.
function fixture(kind, failAt) {
  const notices = [];
  const posts = [];
  let cursor = 0,
    effects = [],
    reads = 0,
    locale = "en",
    t = (s) => s;
  const hooks = [];
  const react = {
    useState(initial) {
      const index = cursor++;
      hooks[index] ??= {
        value: typeof initial === "function" ? initial() : initial,
      };
      return [
        hooks[index].value,
        (value) => {
          hooks[index].value =
            typeof value === "function" ? value(hooks[index].value) : value;
        },
      ];
    },
    useRef(initial) {
      const index = cursor++;
      hooks[index] ??= { current: initial };
      return hooks[index];
    },
    useEffect(callback, deps) {
      const index = cursor++,
        old = hooks[index];
      if (!old || deps.some((d, i) => d !== old.deps[i])) {
        hooks[index] = { deps };
        effects.push(() => {
          old?.cleanup?.();
          hooks[index].cleanup = callback();
        });
      }
    },
  };
  const request =
    kind === "payment"
      ? {
          amount_cents: 1200,
          tip_cents: 0,
          method: "CASH",
          allocation: "SERVICE",
          idempotency_key: "cb14a3c6-a3b8-42ed-a847-089dfd65a2ff",
        }
      : { creation_idempotency_key: "saved-key", branch_id: "branch-a" };
  const org = { id: "org-a", branch_scope: null },
    user = { id: "user-a" };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "react-native": { Alert: {}, View: "View" },
    "lucide-react-native": {
      HandCoins: "Icon",
      Link2: "Icon",
      RefreshCw: "Icon",
      ReceiptText: "Icon",
    },
    "expo-router": {
      useLocalSearchParams: () => ({}),
      router: { replace: () => assert.fail("should not navigate") },
    },
    "expo-crypto": { randomUUID: () => "new-key" },
    "expo-secure-store": {
      setItemAsync: async () => {},
      deleteItemAsync: async () => {},
      getItemAsync: async () => {
        reads++;
        return reads === 1 ? JSON.stringify(request) : null;
      },
    },
    axios: { isAxiosError: () => false },
    "date-fns": { format: () => "2026-10-03" },
    "@tanstack/react-query": {
      useQueryClient: () => ({ invalidateQueries: async () => {} }),
      useQuery: () => ({ isPending: true, refetch: async () => {} }),
    },
  };
  const modules = {
    "lib/bookingCalendar":load("src/lib/bookingCalendar.ts",{}),
    "lib/unsavedChanges":{requestLeave:fn=>fn()},
    "components/ScreenFooter":{ScreenFooter:"ScreenFooter"},
    "hooks/useUnsavedChanges": { useUnsavedChanges() {} },
    "lib/session": {
      useSession: Object.assign((fn) => fn({ user }), { getState: () => ({ user }) }),
      api: {
        post: async (url) => {
          posts.push(url);
          if (posts.length === failAt) throw new Error("Connection lost");
          return { data: {} };
        },
      },
      errorText: (_, fallback) => fallback,
    },
    "lib/organizations": {
      useOrganization: Object.assign(
        (fn) => fn ? fn({ organization: org, mode: "management" }) : { organization: org, mode: "management" },
        { getState: () => ({ organization: org, mode: "management" }) },
      ),
      permits: () => true,
    },
    "lib/preferences": { usePreferences: (fn) => fn({ locale }) },
    "lib/i18n": { useT: () => t, translate: (s) => s },
    "design/theme": { useTheme: () => ({ colors: {} }), fonts: {} },
    "lib/manualPayment": load("src/lib/manualPayment.ts", {
      "./money": load("src/lib/money.ts", {}),
    }),
    "lib/toast": {
      showSuccess: (message, orgId) => notices.push({ message, orgId }),
    },
    "components/bookings/BookingPaymentSummary": { BookingPaymentSummary: "BookingPaymentSummary" },
    "components/BookingFinancialActions": {
      BookingFinancialActions: "BookingFinancialActions",
    },
    "components/StatusBadge": { StatusBadge: "StatusBadge" },
    "components/LoadingState": { LoadingState: "LoadingState" },
    "components/Sheet": { Sheet: "Sheet" },
    "components/FormSheet": { FormSheet: "FormSheet" },
    "components/BookingCustomerSheet": { BookingCustomerSheet: "BookingCustomerSheet" },
    "lib/validationError": load("src/lib/validationError.ts", {}),
    "lib/rebooking": load("src/lib/rebooking.ts", {}),
    "lib/customerForm": load("src/lib/customerForm.ts", {}),
    "components/ListControls": { BackButton: "BackButton" },
    "components/PageElements": {
      PageHeader: "PageHeader",
      EmptyState: "EmptyState",
    },
    "components/WorkflowControls": { OptionPicker: "OptionPicker" },
    "lib/money": load("src/lib/money.ts", {}),
    "lib/cashCollection": load("src/lib/cashCollection.ts", {}),
    "components/OrganizationGate": { OrganizationGate: "Gate" },
    "components/ui": Object.fromEntries(
      ["Screen", "Title", "Card", "Label", "Muted", "Button"].map((s) => [
        s,
        s,
      ]),
    ),
    "components/Choice": { Choice: "Choice" },
    "components/Field": { Field: "Field" },
    "components/DateField": { DateField: "DateField" },
  };
  for (const [name, value] of Object.entries(modules)) {
    deps["../" + name] = value;
    if (name.startsWith("components/")) deps["./" + name.slice(11)] = value;
    deps["../../" + name] = value;
  }
  deps["./terminal/TerminalPanel"] = { TerminalPanel: () => null };
  const component =
    kind === "payment"
      ? load("src/components/Payments.tsx", deps).Payments
      : (() => {
          const Page = load("src/app/booking/new.tsx", deps).default;
          return Page().props.children.type;
        })();
  return {
    render() {
      cursor = 0;
      effects = [];
      const node = component({
        id: "booking-a",
        booking: {
          status: "CONFIRMED",
          total_cents: 1200,
          class_coverage_cents: 0,
          currency: "USD",
          tips_allowed_snapshot: true,
        },
      });
      for (const effect of effects) effect();
      return node;
    },
    changeLocale() {
      locale = "es";
      t = (s) => "es:" + s;
    },
    reads: () => reads,
    notices,
    posts,
  };
}
function buttons(node) {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(buttons);
  return [
    ...(node.type === "Button" ? [node.props.label] : []),
    ...buttons(node.props?.children),
  ];
}
for (const kind of ["payment", "booking"])
  test(`${kind} recovery keeps its original request when the language changes`, async () => {
    const f = fixture(kind);
    f.render();
    await Promise.resolve();
    await Promise.resolve();
    let labels = buttons(f.render());
    assert.ok(labels.some((s) => s.startsWith("Retry same")));
    f.changeLocale();
    f.render();
    await Promise.resolve();
    await Promise.resolve();
    labels = buttons(f.render());
    assert.equal(
      f.reads(),
      1,
      "language changes must not start a competing storage read",
    );
    assert.ok(
      labels.some((s) => s.startsWith("es:Retry same")),
      "the pending request remains available with translated controls",
    );
  });

function button(node, label) {
  if (!node || typeof node !== "object") return undefined;
  if (Array.isArray(node))
    return node.map((n) => button(n, label)).find(Boolean);
  if (node.type === "Button" && node.props.label === label) return node;
  return button(node.props?.children, label);
}
for (const failAt of [undefined, 1, 2]) {
  test(`payment success feedback requires confirmed recording and acknowledgement (failure at ${failAt ?? "none"})`, async () => {
    const f = fixture("payment", failAt);
    f.render();
    await new Promise(setImmediate);
    const retry = button(f.render(), "Retry same payment");
    assert.ok(retry);
    retry.props.onPress();
    await new Promise(setImmediate);
    assert.equal(f.posts.length, failAt === 1 ? 1 : 2);
    assert.equal(f.notices.length, failAt ? 0 : 1);
    if (!failAt) {
      assert.equal(f.notices[0].message, "Payment recorded.");
      assert.equal(f.notices[0].orgId, "org-a");
      assert.equal(button(f.render(), "Retry same payment"), undefined);
    } else {
      assert.ok(
        button(f.render(), "Retry same payment"),
        "uncertain outcomes retain the original recovery request",
      );
    }
  });
}
