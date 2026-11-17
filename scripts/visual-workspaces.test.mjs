import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
function load(path, deps = {}) {
  const exports = {};
  vm.runInNewContext(compile(readFileSync(path, "utf8")), {
    exports,
    Intl,
    Date,
    URL,
    require: (k) => deps[k],
  });
  return exports;
}
const money = load("src/lib/money.ts"),
  serviceModel = load("src/lib/serviceForm.ts", {
    "./money": money,
    "./paymentPolicyForm": load("src/lib/paymentPolicyForm.ts"),
  }),
  customerModel = load("src/lib/customerForm.ts");
const hours = load("src/lib/openingHours.ts");
const jsx = (type, props) => ({ type, props });
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node?.props) return [];
  return [node, ...nodes(node.props.children)];
}
const tick = () => new Promise((resolve) => setImmediate(resolve));
function harness(path, component, props) {
  const categoryQuery = { data: [], isPending: false, error: null };
  const states = [],
    refs = [],
    events = [],
    exports = {};
  let index = 0,
    ri = 0,
    blocked = false,
    pending,
    failRead = false,
    failPrice = false,
    hold;
  const org = { id: "org-a", branch_scope: null },
    user = { id: "user-a" },
    session = { user },
    access = { organization: org, mode: "management" };
  let stored = props.service ?? props.customer;
  const deps = {
    react: {
      useState: (init) => {
        const i = index++;
        if (!(i in states))
          states[i] = typeof init === "function" ? init() : init;
        return [
          states[i],
          (v) => {
            states[i] = typeof v === "function" ? v(states[i]) : v;
          },
        ];
      },
      useRef: (init) => (refs[ri++] ??= { current: init }),
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      View: "View",
      Image: "Image",
      useWindowDimensions: () => ({ width: 390, fontScale: 1 }),
    },
    "expo-router": {
      router: { push: (x) => events.push(x), replace: (x) => events.push(x) },
    },
    "@tanstack/react-query": {
      useQuery: (options) => options.queryKey.includes("service-categories") ? categoryQuery : ({ data: [], isPending: false }),
      useQueryClient: () => ({
        invalidateQueries() {},
        setQueryData(_key, data) {
          if (props.service) props.service = data;
        },
      }),
    },
    "../design/theme": {
      useTheme: () => ({ colors: {}, dark: true }),
      fonts: {},
    },
    "../lib/i18n": { useT: () => (s) => s },
    "../lib/preferences": { usePreferences: (f) => f({ locale: "en" }) },
    "../lib/serviceForm": serviceModel,
    "../lib/money": money,
    "../lib/customerForm": customerModel,
    "../lib/organizations": {
      useOrganization: Object.assign((f) => f(access), {
        getState: () => access,
      }),
      permits: (org, _permissions, wide = false) => !blocked && (!wide || org.branch_scope === null),
    },
    "../lib/session": {
      useSession: Object.assign((f) => f(session), { getState: () => session }),
      errorText: (e) => e.message,
      api: {
        get: async () => {
          if (hold) await hold;
          if (failRead) throw Error("read failed");
          return { data: stored };
        },
        post: async (url, body) => {
          events.push({ url, body });
          if (failPrice) throw Error("response lost");
          stored = { ...stored, base_price_cents: body.price_cents };
          return { data: { id: "price-new" } };
        },
        patch: async (url, body) => {
          events.push({ url, body });
          stored = { ...stored, ...body };
          return { data: { id: stored.id } };
        },
      },
    },
    "../lib/toast": { showSuccess: () => events.push("success") },
    "../lib/photos": { canManagePhotos: () => false },
    "../hooks/useUnsavedChanges": { useUnsavedChanges: () => "parent-draft" },
    "../lib/unsavedChanges": {
      useUnsavedStore: {
        getState: () => ({
          entries: { "parent-draft": {}, "child-draft": {} },
        }),
      },
      requestLeave: (action, ids) => {
        events.push({ leave: ids });
        if (blocked) pending = action;
        else action();
      },
    },
    "../hooks/useWorkspaceAction": {
      useWorkspaceAction: () => ({
        user,
        org,
        busy: false,
        uncertain: false,
        allowed: !blocked,
        run: async (fn) => {
          try {
            return await fn();
          } catch (e) {
            events.push(e.message);
          }
        },
        refresh: async () => {},
      }),
    },
    "../lib/validationError": { LocalValidationError: Error },
  };
  const source = readFileSync(path, "utf8"),
    ast = ts.createSourceFile(
      path,
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
  for (const item of ast.statements)
    if (ts.isImportDeclaration(item) && !(item.moduleSpecifier.text in deps))
      deps[item.moduleSpecifier.text] = Object.fromEntries(
        (item.importClause?.namedBindings?.elements ?? []).map((n) => [
          n.name.text,
          n.name.text,
        ]),
      );
  vm.runInNewContext(
    compile(source + `\nexports.TestComponent=${component};`),
    { exports, Intl, URL, Date, require: (k) => deps[k] },
  );
  const render = () => {
    index = 0;
    ri = 0;
    return nodes(exports.TestComponent(props));
  };
  return {
    render,
    categoryQuery,
    setBranchScope: scope => { org.branch_scope = scope; },
    events,
    props,
    field: (label) =>
      render().find((n) => n.type === "Field" && n.props.label === label),
    button: (label) =>
      render().find((n) => n.type === "Button" && n.props.label === label),
    block: () => {
      blocked = true;
    },
    accept: () => {
      blocked = false;
      pending?.();
    },
    failPrice: () => {
      failPrice = true;
    },
    failRead: () => {
      failRead = true;
    },
    defer: (p) => {
      hold = p;
    },
    stored: () => stored,
  };
}
const service = {
  id: "service-a",
  name: "Haircut",
  stripe_tax_code: "txcd_20030000",
  description: "",
  category_id: null,
  duration_minutes: 30,
  buffer_before_minutes: 0,
  buffer_after_minutes: 0,
  base_price_cents: 5000,
  price_display_mode: "EXACT",
  min_advance_minutes: 0,
  accepts_tips: true,
  is_active: true,
  is_public: true,
  class_minimum_commitment_cycles: 0,
  class_trial_days: 0,
  class_cancellation_notice_hours: 0,
  class_late_cancel_consumes_credit: true,
  class_no_show_consumes_credit: true,
};
const customer = {
  id: "customer-a",
  first_name: "Jamie",
  last_name: "Lee",
  is_active: true,
  created_at: "2026-10-01",
  notes: null,
  emails: [{ email: "jamie@example.test", label: null, is_primary: true }],
  phones: [],
  merged_emails: [
    { value: "jamie@example.test", source: "business", is_primary: true },
  ],
  merged_phones: [],
  duplicate_review: [],
};
test("service overview exposes the website sections together and read-only roles cannot save", () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service },
    embedded: true,
  });
  assert.deepEqual(
    h
      .render()
      .filter((n) => n.type === "Card" && n.props.title)
      .map((n) => n.props.title),
    ["Identity", "Time", "Pricing", "Booking & publishing"],
  );
  assert.equal(
    h.render().some((n) => n.type === "Tabs"),
    false,
  );
  assert.equal(h.field("Name").props.required, true);
  const r = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service },
    embedded: true,
    readOnly: true,
  });
  assert.equal(r.field("Name").props.editable, false);
  assert.equal(r.button("Save changes"), undefined);
});
test("service saves inline, normalizes its draft, and blocks a second simultaneous write", async () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service },
    embedded: true,
  });
  let release;
  h.defer(new Promise((r) => (release = r)));
  h.field("Name").props.onChangeText("  New name  ");
  h.button("Save").props.onPress();
  h.button("Save").props.onPress();
  release();
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 1);
  assert.equal(h.field("Name").props.value, "New name");
  assert.equal(h.button("Save").props.disabled, true);
  assert.equal(h.button("View details"), undefined);
});
test("a confirmed service write followed by a failed read cannot be submitted twice", async () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service },
    embedded: true,
  });
  let release;
  h.defer(new Promise((r) => (release = r)));
  h.field("Name").props.onChangeText("New");
  h.button("Save").props.onPress();
  release();
  // Fail the follow-up GET after the preflight has passed.
  queueMicrotask(() => queueMicrotask(() => h.failRead()));
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 1);
  assert.ok(h.button("Refresh"));
  assert.equal(h.button("Save").props.disabled, true);
  h.button("Save").props.onPress();
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 1);
});
test("access revoked while the service preflight is pending prevents the write", async () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service },
    embedded: true,
  });
  let release;
  h.defer(new Promise((r) => (release = r)));
  h.field("Name").props.onChangeText("New");
  h.button("Save").props.onPress();
  h.block();
  release();
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 0);
});
test("customer details has website tabs and retains parent edits while guarding child drafts", () => {
  const h = harness("src/components/CustomerWorkspace.tsx", "CustomerContent", {
    customer: { ...customer },
  });
  assert.deepEqual(
    Array.from(
      h.render().find((n) => n.type === "Tabs").props.items,
      (x) => x.label,
    ),
    ["Details", "Contacts", "Account & payments", "Bookings"],
  );
  h.button("Edit").props.onPress();
  h.field("First name").props.onChangeText("Taylor");
  h.render()
    .find((n) => n.type === "Tabs")
    .props.onChange("contacts");
  assert.deepEqual(Array.from(h.events.at(-1).leave), ["child-draft"]);
  h.render()
    .find((n) => n.type === "Tabs")
    .props.onChange("details");
  assert.equal(h.field("First name").props.value, "Taylor");
  h.button("Cancel").props.onPress();
  h.button("Edit").props.onPress();
  assert.equal(h.field("First name").props.value, "Jamie");
});
test("copy hours clones each range so editing a target cannot change its source", () => {
  const week = { 1: [{ start: "09:00", end: "17:00" }], 6: [] };
  const next = hours.copyOpeningDay(week, 1, [1, 2, 3, 4, 5]);
  next["2"][0].start = "10:00";
  assert.equal(week["1"][0].start, "09:00");
  assert.equal(next["3"][0].start, "09:00");
  assert.deepEqual(next["6"], []);
});
test("hours calendar includes Monday-first adjacent dates and honors closures over custom hours", () => {
  assert.equal(hours.monthDates("2026-10")[0], "2026-09-28");
  assert.equal(hours.monthDates("2026-10").length, 42);
  const exceptions = [
    {
      id: "x",
      type: "CUSTOM_HOURS",
      recurrence: "YEARLY",
      start_date: "2024-10-08",
      end_date: "2024-10-08",
      start: "10:00",
      end: "12:00",
    },
    {
      id: "y",
      type: "CLOSED",
      start_date: "2026-10-08",
      end_date: "2026-10-08",
    },
  ];
  assert.equal(
    hours.openingForDate({}, exceptions, "2026-10-08").ranges.length,
    0,
  );
  assert.equal(
    hours.openingForDate({}, exceptions, "2027-10-08").ranges[0].start,
    "10:00",
  );
});

test("changing booking format submits class fields with the new format", () => {
  const initial = serviceModel.serviceDraft(service);
  const draft = { ...initial, bookingType: "CLASS", capacity: "12" };
  const body = serviceModel.servicePatch(draft, initial, true);
  assert.equal(body.booking_type, "CLASS");
  assert.equal(body.default_capacity, 12);
  assert.equal(body.class_billing_mode, "PER_SESSION");
  const next = serviceModel.servicePatch(
    { ...draft, bookingType: "APPOINTMENT" },
    draft,
    false,
  );
  assert.equal(next.booking_type, "APPOINTMENT");
  assert.equal(next.default_capacity, null);
  assert.equal(next.class_billing_mode, null);
});

test("inline service price edits append price history and reload the canonical price", async () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service, base_currency: "USD" },
    embedded: true,
  });
  h.field("Base price (USD)").props.onChangeText("65.25");
  h.button("Save").props.onPress();
  await tick();
  const writes = h.events.filter((e) => e?.url);
  assert.equal(writes.length, 2);
  assert.ok(writes[1].url.endsWith("/prices"));
  assert.equal(writes[1].body.price_cents, 6525);
  assert.equal(h.field("Base price (USD)").props.value, "65.25");
  assert.equal(h.button("Save").props.disabled, true);
});
test("lost price responses cannot replay a partly saved service change", async () => {
  const h = harness("src/components/ServiceCreate.tsx", "ServiceCreate", {
    service: { ...service, base_currency: "USD" },
    embedded: true,
  });
  h.failPrice();
  h.field("Name").props.onChangeText("Cut");
  h.field("Base price (USD)").props.onChangeText("70");
  h.button("Save").props.onPress();
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 2);
  assert.equal(h.button("Save").props.disabled, true);
  h.button("Save").props.onPress();
  await tick();
  assert.equal(h.events.filter((e) => e?.url).length, 2);
  assert.ok(h.button("Refresh"));
});
const policies = load("src/lib/paymentPolicyForm.ts");
const assignment = load("src/lib/assignmentForm.ts", {
  "./paymentPolicyForm": policies,
});
const prices = load("src/lib/assignmentPrice.ts");
test("inline policy validation preserves integer cents and basis points and clears incompatible fields", () => {
  const p = {
    mode: "DEPOSIT_REQUIRED",
    hold_minutes: 35,
    deposit: { type: "PERCENT", value: 10000, refund_policy: "REFUNDABLE" },
    pay_later_due: "AFTER_BOOKING",
  };
  assert.equal(policies.validatePaymentPolicy(p).deposit.value, 10000);
  assert.equal(
    policies.validatePaymentPolicy({ ...p, mode: "BOOK_ONLY" }).deposit,
    null,
  );
  assert.equal(policies.validatePaymentPolicy(p).pay_later_due, null);
  assert.throws(
    () =>
      policies.validatePaymentPolicy({
        ...p,
        deposit: { ...p.deposit, value: 10001 },
      }),
    /deposit/,
  );
  assert.throws(
    () => policies.validatePaymentPolicy({ ...p, hold_minutes: 34 }),
    /hold/,
  );
  assert.throws(
    () => policies.validatePaymentPolicy({ ...p, hold_minutes: 60.5 }),
    /hold/,
  );
});
test("blank assignment overrides inherit defaults while time and daily limits reject invalid values", () => {
  const draft = assignment.assignmentDraft({});
  const body = assignment.assignmentPayload(draft, false);
  assert.equal(body.duration_override_minutes, null);
  assert.equal(body.customer_payment_policy_override, null);
  for (const [key, value] of [
    ["duration_override_minutes", "0"],
    ["duration_override_minutes", "1.5"],
    ["buffer_before_override_minutes", "1441"],
    ["daily_limit_override", "1001"],
    ["no_show_fee_override", "-1"],
  ])
    assert.throws(
      () => assignment.assignmentPayload({ ...draft, [key]: value }, false),
      /override/,
    );
  assert.equal(
    assignment.assignmentPayload(
      { ...draft, no_show_fee_override: "12.50" },
      true,
    ).no_show_fee_override,
    12.5,
  );
});
test("assignment price preview uses the effective scoped price, not future or expired rows", () => {
  const now = Date.parse("2026-10-08T12:00:00Z"),
    row = {
      branch_id: "b",
      worker_id: null,
      active_from: "2026-10-01T00:00:00Z",
      active_to: null,
    };
  const rows = [
    { ...row, id: "future", active_from: "2026-11-01T00:00:00Z" },
    { ...row, id: "current" },
    { ...row, id: "expired", active_to: "2026-10-08T12:00:00Z" },
    { ...row, id: "worker", worker_id: "w" },
    { ...row, id: "other", branch_id: "c" },
  ];
  assert.equal(
    prices.activeAssignmentPrice(rows, "b", undefined, now).id,
    "current",
  );
  assert.equal(prices.activeAssignmentPrice(rows, "b", "w", now).id, "worker");
  assert.equal(
    prices.activeAssignmentPrice(rows, "missing", undefined, now),
    undefined,
  );
});

test("customer business contacts never use merged account rows", () => {
  const own={email:"business@example.test",label:"Office",is_primary:true};
  const shared={value:"private@example.test",source:"account",is_primary:true};
  const h=harness("src/components/CustomerWorkspace.tsx","CustomerContent",{customer:{...customer,emails:[own],phones:[],shares_account_contacts:true,account_emails:[shared],account_phones:[],merged_emails:[{value:own.email,source:"org"},shared]}});
  h.render().find(n=>n.type==="Tabs").props.onChange("contacts");
  const lists=h.render().filter(n=>n.type==="CustomerContactList");
  assert.equal(lists[0].props.contacts.length,1);
  assert.equal(lists[0].props.contacts[0].value,own.email);
  assert.equal(lists[0].props.contacts[0].source,"org");
  assert.ok(h.render().some(n=>n.type==="SharedCustomerContacts"));
  h.button("Edit").props.onPress();
  const editors=h.render().filter(n=>n.type==="CustomerContactRows");
  assert.equal(editors[0].props.rows.length,1);
  assert.equal(JSON.stringify(editors).includes(shared.value),false);
});

test("service category selection stays disabled until a successful category read", () => {
 const h=harness("src/components/ServiceCreate.tsx", "ServiceCreate", { service, embedded:true });
 const picker=()=>h.render().find(n=>n.type==="OptionPicker"&&n.props.label==="Category");
 h.categoryQuery.isPending=true;
 assert.equal(picker().props.disabled,true);
 h.categoryQuery.isPending=false;
 h.categoryQuery.error=Error("Offline");
 assert.equal(picker().props.disabled,true);
 h.categoryQuery.data=[{id:"hair",name:"Hair"}];
 assert.equal(picker().props.disabled,true);
 h.categoryQuery.error=null;
 assert.equal(picker().props.disabled,false);
 assert.ok(picker().props.options.some(o=>o.value==="hair"));
});

for (const program of [false, true]) test(`branch-scoped service creator can submit ${program ? 'class program' : 'appointment'} without global assignments`, async () => {
  const h = harness('src/components/ServiceCreate.tsx', 'ServiceCreate', { program });
  h.setBranchScope(['branch-a']);
  h.field(program ? 'Program name' : 'Service name').props.onChangeText('QA scoped creation');
  h.render().find(n => n.type === 'Tabs').props.onChange('pricing');
  h.render().find(n => n.type === 'Choice' && n.props.label === 'Tax category').props.onChange({ id: 'txcd_20030000', label: 'General services' });
  h.field('Base price (USD)').props.onChangeText('25');
  const submit = h.button(program ? 'Create program' : 'Create service');
  assert.equal(submit.props.disabled, false);
  submit.props.onPress();
  await tick();
  const writes = h.events.filter(e => e?.url === '/orgs/org-a/services');
  assert.equal(writes.length, 1);
  assert.equal(writes[0].body.branch_ids, undefined);
  assert.equal(writes[0].body.worker_ids, undefined);
});
test('branch-scoped access still cannot save shared service edits', async () => {
  const h = harness('src/components/ServiceCreate.tsx', 'ServiceCreate', { service: { ...service }, embedded: true });
  h.setBranchScope(['branch-a']);
  h.field('Name').props.onChangeText('Global service edit');
  h.button('Save').props.onPress();
  await tick();
  assert.equal(h.events.filter(e => e?.url).length, 0);
});

test('tax picker ranks category-name matches before description-only matches',async()=>{
 const source=ts.createSourceFile('ServiceCreate.tsx',readFileSync('src/components/ServiceCreate.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let loader;
 function visit(n){if(ts.isJsxSelfClosingElement(n)&&n.tagName.getText(source)==='Choice'&&n.getText(source).includes('tax-code-choices')){const attr=n.attributes.properties.find(a=>a.name?.getText(source)==='load');loader=attr.initializer.expression.getText(source);}ts.forEachChild(n,visit);}visit(source);
 const data=[{id:'goods',name:'Cosmetics',description:'Products for nail care '.repeat(30)},{id:'service',name:'Manicure nail services',description:'Personal services'}];
 const run=vm.runInNewContext(ts.transpileModule('('+loader+')',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,{taxCodes:{data}});
 const result=await run('nail',1);assert.deepEqual(Array.from(result.items,x=>x.id),['service','goods']);assert.equal(result.has_more,false);assert.equal(result.items.find(item=>item.id==='goods').detail.length,181);
});

test('service footer removes completed requirements and permits an explicit zero price',()=>{
 const h=harness('src/components/ServiceCreate.tsx','ServiceCreate',{});
 const has=text=>h.render().some(n=>n.props.children===text);
 assert.ok(has('Enter a name in Details.'));assert.ok(has('Choose a tax category in Pricing.'));assert.ok(has('Enter a price in Pricing (0 for a free service).'));
 h.field('Service name').props.onChangeText('Consultation');assert.equal(has('Enter a name in Details.'),false);
 h.render().find(n=>n.type==='Tabs').props.onChange('pricing');
 h.render().find(n=>n.type==='Choice'&&n.props.label==='Tax category').props.onChange({id:'txcd_20030000',label:'Services'});assert.equal(has('Choose a tax category in Pricing.'),false);assert.ok(has('Enter a price in Pricing (0 for a free service).'));
 assert.equal(h.button('Create service').props.disabled,true);h.field('Base price (USD)').props.onChangeText('0');assert.equal(has('Enter a price in Pricing (0 for a free service).'),false);assert.equal(h.button('Create service').props.disabled,false);
});
