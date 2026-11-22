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
  border: "#333",
  "text-subtle": "#999",
  brand: "#888",
  info: "#68f",
  success: "#0f0",
  danger: "#f00",
};
const common = {
  "../lib/unsavedChanges": { requestLeave: action => action() },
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
    const navigations = [];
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
      "../lib/unsavedChanges": { requestLeave: action => action() },
      "expo-router": { router: { replace(path) { navigations.push(path); }, push() { throw new Error("Use the sidebar route replacement for dashboard shortcuts"); } } },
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
      shortcut.props.onPress();
      assert.deepEqual(navigations, ["/bookings"]);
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

function dashboardFixture() {
  const state=[];let cursor=0;
  const report={branches:[],upcoming:[],status_counts:{},booked_value_by_currency:[],currencies:[{currency:'USD',totals:{unreconciled_stripe_count:0},payment_methods:[{method:'CASH',net_cents:0}],series:[]},{currency:'EUR',totals:{},payment_methods:[],series:[]}],services:[],current:{booked_value_by_currency:[],completed_value_by_currency:[],average_ticket_by_currency:[]},changes:{booked_value_percent_by_currency:[]},cancellations:{recorded_fee_by_currency:[]},totals:{},workers:[]};
  const deps={...common,
    react:{useState(initial){const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return[state[i],v=>{state[i]=typeof v==='function'?v(state[i]):v;}];}},
    'lucide-react-native':new Proxy({},{get:(_,key)=>key}),
    '@tanstack/react-query':{useQuery:()=>({data:report,isPending:false,error:null}),useQueryClient:()=>({refetchQueries:async()=>{}})},
    'expo-router':{router:{push(){}}},'date-fns':{format,subDays},
    '../lib/session':{useSession:fn=>fn({user:{id:'u'}}),errorText:()=>''},
    '../lib/organizations':{useOrganization:fn=>fn({organization:{id:'o'}}),permits:()=>true},
    '../lib/dashboard':model,
  };
  for(const [path,names] of Object.entries({DashboardConfirm:['DashboardConfirm'],LoadingState:['LoadingState'],Sheet:['Sheet'],ResponsiveGrid:['ResponsiveGrid'],TabPanel:['TabPanel'],OrganizationGate:['OrganizationGate'],ui:['Screen','Card','Label','Muted','Button'],PageElements:['PageHeader','Tabs'],SegmentedControl:['SegmentedControl'],WorkflowControls:['OptionPicker'],DateField:['DateField'],DashboardCharts:['IncomeTrendChart','ServiceMixChart'],ListControls:['RowLink']}))deps['../components/'+path]=Object.fromEntries(names.map(name=>[name,name]));
  const {default:Page}=load('src/app/dashboard.tsx',deps),Content=Page().props.children.type;
  const render=()=>{cursor=0;return Content();};
  const find=(type,label)=>nodes(render()).find(n=>n.type===type&&(!label||n.props.label===label));
  return{render,find};
}

test('dashboard custom dates and currency share the branch filter area below tabs',()=>{
  const f=dashboardFixture();f.find('SegmentedControl','Range').props.onChange('custom');
  const tree=f.render(),area=nodes(tree).find(n=>n.type==='View'&&n.props.style?.borderBottomWidth===1&&nodes(n).some(child=>child.type==='OptionPicker'&&child.props.label==='Branch'));
  assert.ok(area);
  for(const label of ['From','To'])assert.ok(nodes(area).some(n=>n.type==='DateField'&&n.props.label===label));
  assert.ok(nodes(area).some(n=>n.type==='OptionPicker'&&n.props.label==='Currency'));
  assert.equal(nodes(area).some(n=>n.type==='Tabs'),false);
  assert.ok(f.find('DateField','From').props.maximumDate);assert.ok(f.find('DateField','To').props.minimumDate);
});

test('performance custom dates have an explicit preset reset',()=>{
  const f=dashboardFixture();f.find('Tabs').props.onChange('performance');
  f.find('DateField','From').props.onChange('2026-10-01');
  assert.equal(f.find('SegmentedControl','Performance period').props.value,'');
  f.find('Button','Use preset range').props.onPress();
  assert.equal(f.find('DateField','From').props.value,'');assert.equal(f.find('DateField','To').props.value,'');
  assert.equal(f.find('SegmentedControl','Performance period').props.value,'week');
});

for(const [label,definition] of [
 ['Customer payments','Successful customer payments recorded in this range, before refunds. This includes service value, tips, tax, and any customer-paid platform fee.'],
 ['Refunds sent','Successful refunds issued in this range, including refunded service value, tips, tax, and customer-paid fees.'],
 ['Payment fees','Known Stripe and external processing fees. Manually recorded payments without an entered fee cannot be deducted.'],
])test(`${label} help expands beyond the short caption`,()=>{
 const f=dashboardFixture();nodes(f.render()).find(n=>n.type==='Pressable'&&n.props.accessibilityLabel===`More information: ${label}`).props.onPress();
 const sheet=nodes(f.render()).find(n=>n.type==='Sheet');assert.ok(texts(sheet).includes(definition));
});

test('financial breakdown uses separate labels and amounts including unreconciled count',()=>{
 const f=dashboardFixture();nodes(f.render()).find(n=>n.type==='Pressable'&&texts(n).includes('Financial breakdown')).props.onPress();
 const tree=f.render();for(const label of ['Available in Stripe','Unreconciled Stripe transactions'])assert.ok(texts(tree).includes(label));
 assert.equal(texts(tree).some(value=>value.startsWith('Available in Stripe:')),false);
 const row=nodes(tree).find(n=>n.type==='View'&&n.props.style?.justifyContent==='space-between'&&texts(n).includes('Unreconciled Stripe transactions'));
 assert.ok(texts(row).includes('0'));
 for (const label of ['Dation fees', 'External processing fees']) {
   const feeRow=nodes(tree).find(n=>n.type==='View'&&n.props.style?.justifyContent==='space-between'&&texts(n).includes(label));
   assert.ok(texts(feeRow).includes('$0.00'));
   assert.equal(texts(feeRow).includes('-$0.00'),false);
 }
});

test('operations keeps booked value separate from six status counts',()=>{
 const f=dashboardFixture();f.find('Tabs').props.onChange('operations');
 const grid=nodes(f.render()).find(n=>n.type==='ResponsiveGrid'&&n.props.dividers);
 assert.ok(grid);assert.equal(texts(grid).includes('Booked value today'),false);
 assert.equal(nodes(grid).filter(n=>n.type==='Pressable').length,6);
 assert.ok(texts(f.render()).includes('Booked value today'));
});

test('expanded chart data uses divided rows instead of nested cards and has a bottom collapse action',()=>{
 const tree=chart([point('2026-09-01'),point('2026-09-02')]);
 assert.equal(nodes(tree).filter(n=>n.type==='Card').length,0);
 assert.equal(nodes(tree).filter(n=>n.type==='Button'&&n.props.label==='Hide data').length,2);
});
