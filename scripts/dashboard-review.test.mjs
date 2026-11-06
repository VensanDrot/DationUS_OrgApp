import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
const jsx = (type, props) => ({ type, props });
function load(path, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + path, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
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
    },
  );
  return exports;
}
const colors = {
  text: "#fff",
  brand: "#888",
  info: "#68f",
  success: "#0f0",
  danger: "#f00",
};
const common = {
  "react/jsx-runtime": { jsx, jsxs: jsx },
  "react-native": { View: "View", Pressable: "Pressable", useWindowDimensions: () => ({ width: 390, fontScale: 1 }) },
  "../design/theme": { useTheme: () => ({ colors }), fonts: {} },
  "../lib/preferences": { usePreferences: (fn) => fn({ locale: "en" }) },
  "../lib/i18n": { useT: () => (s) => s },
};
function nodes(tree) {
  if (!tree || typeof tree !== "object") return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
function texts(tree) {
  if (typeof tree === "string") return [tree];
  if (!tree || typeof tree !== "object") return [];
  return Array.isArray(tree)
    ? tree.flatMap(texts)
    : texts(tree.props?.children);
}
const model = load("src/lib/dashboard.ts");
function chart(series, visible = ["refunded_cents"]) {
  const state = [300, "activity", visible, null, true];
  let i = 0;
  const { IncomeTrendChart } = load("src/components/DashboardCharts.tsx", {
    ...common,
    react: { useState: () => [state[i++], () => {}] },
    "react-native-svg": {
      __esModule: true,
      default: "Svg",
      Circle: "Circle",
      Line: "Line",
      Polyline: "Polyline",
      Text: "SvgText",
    },
    "./ui": { Card: "Card", Label: "Label", Muted: "Muted", Button: "Button" },
    "./SegmentedControl": { SegmentedControl: "SegmentedControl" },
    "../lib/dashboard": model,
  });
  return IncomeTrendChart({ series, currency: "USD", granularity: "week" });
}
const point = (date) => ({
  bucket_start: date,
  expected_cents: 100,
  customer_payments_cents: 100,
  net_business_proceeds_cents: 90,
  refunded_cents: 0,
  cumulative_net_business_proceeds_cents: 90,
});
test("zero refunds remain a plotted zero line when other series are hidden", () => {
  const tree = chart([point("2025-09-01"), point("2026-09-01")]);
  assert.ok(nodes(tree).some((n) => n.type === "Svg"));
  assert.ok(!texts(tree).includes("Financial activity will appear here."));
  assert.ok(texts(tree).includes("Sep 1, 2025"));
  assert.ok(texts(tree).includes("Sep 1, 2026"));
});
test("empty chart still has an explicit no-data state", () => {
  const tree = chart([]);
  assert.ok(!nodes(tree).some((n) => n.type === "Svg"));
  assert.ok(texts(tree).includes("Financial activity will appear here."));
});
for (const billing of [true, false])
  test(`refresh fetches each active scoped report once (billing=${billing})`, async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    const calls = [];
    const observers = [];
    let configs = [];
    let ready = false;
    const useQuery = (options) => {
      configs.push(options);
      const observer = new QueryObserver(client, options);
      const unsub = observer.subscribe(() => {});
      observers.push(unsub);
      return {
        isPending: !ready,
        isFetching: false,
        refetch: () => observer.refetch(),
        data: ready ? { currencies: [], branches: [], upcoming: [], services: [], booking_count: 0, current: { booked_value_by_currency: [] } } : undefined,
        error: null,
      };
    };
    const org = { id: "org-a" },
      user = { id: "user-a" };
    const { default: Page } = load("src/app/dashboard.tsx", {
      ...common,
      react: {
        useState: (init) => [
          typeof init === "function" ? init() : init,
          () => {},
        ],
      },
      "lucide-react-native": { CircleHelp: "Help" },
      "@tanstack/react-query": { useQuery, useQueryClient: () => client },
      "expo-router": { router: { push() {} } },
      "date-fns": { format, subDays },
      "../components/DashboardConfirm": {
        DashboardConfirm: "DashboardConfirm",
      },
      "../components/LoadingState": { LoadingState: "LoadingState" },
      "../components/Sheet": { Sheet: "Sheet" },
      "../components/ResponsiveGrid": { ResponsiveGrid: "Grid" },
      "../components/TabPanel": { TabPanel: "Panel" },
      "../components/OrganizationGate": { OrganizationGate: "Gate" },
      "../components/ui": {
        Screen: "Screen",
        Card: "Card",
        Label: "Label",
        Muted: "Muted",
        Button: "Button",
      },
      "../components/PageElements": { PageHeader: "Header", Tabs: "Tabs" },
      "../components/SegmentedControl": { SegmentedControl: "SegmentedControl" },
      "../components/WorkflowControls": { OptionPicker: "Picker" },
      "../components/DateField": { DateField: "Date" },
      "../components/DashboardCharts": {
        IncomeTrendChart: "Income",
        ServiceMixChart: "Mix",
      },
      "../components/ListControls": { RowLink: "Link" },
      "../lib/session": {
        useSession: (fn) => fn({ user }),
        errorText: () => "",
        api: {
          get: async (url) => {
            calls.push(url);
            return { data: {} };
          },
        },
      },
      "../lib/organizations": {
        useOrganization: (fn) => fn({ organization: org }),
        permits: () => billing,
      },
      "../lib/dashboard": model,
    });
    try {
      const dashboard = Page().props.children.type();
      await new Promise(setImmediate);
      calls.length = 0;
      const header = nodes(dashboard).find((n) => n.type === "Header");
      assert.equal(header, undefined, "phone dashboard does not repeat the workspace title");
      const shortcut = nodes(dashboard).find((n) => n.type === "Button" && n.props.label === "Bookings");
      assert.ok(shortcut, "phone retains a direct Bookings shortcut");
      assert.equal(shortcut.props.secondary, true, "navigation does not compete with dashboard content");
      const refreshButton = nodes(dashboard).find(
        (n) => n.props.label === "Refresh",
      );
      assert.equal(refreshButton, undefined, "the website uses pull-to-refresh without a second header action");
      assert.equal(typeof dashboard.props.onRefresh, "function");
      dashboard.props.onRefresh();
      await new Promise(setImmediate);
      assert.equal(calls.filter((c) => c.endsWith("/today")).length, 1);
      assert.equal(
        calls.filter((c) => c.endsWith("/analytics")).length,
        billing ? 1 : 0,
      );
      assert.equal(
        calls.filter((c) => c.endsWith("/summary")).length,
        billing ? 0 : 1,
      );
      assert.equal(
        calls.filter(
          (c) =>
            c.endsWith("/top-services") || c.endsWith("/worker-utilization"),
        ).length,
        0,
      );
      assert.ok(
        configs.every(
          (c) => c.queryKey[1] === "org-a" && c.queryKey[2] === "user-a",
        ),
      );
      if (billing) {
        ready = true;
        const emptyDashboard = Page().props.children.type();
        const labels = texts(emptyDashboard);
        for (const label of ["Booked appointment value", "Customer payments", "Business earnings", "Refunds sent", "Payment fees", "Worker tips", "Financial breakdown"])
          assert.ok(labels.includes(label), `empty analytics must still show ${label}`);
        assert.equal(labels.filter(label => label === "$0.00").length, 6);
      }
    } finally {
      observers.forEach((unsub) => unsub());
      client.clear();
    }
  });
