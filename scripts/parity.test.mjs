import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  root,
  hasNativeRoute,
  websitePaths,
  nativePaths,
} from "./route-audit.mjs";
import ts from "typescript";
import vm from "node:vm";
const inventory = JSON.parse(
  readFileSync(root + "/docs/WEB_ROUTE_INVENTORY.json", "utf8"),
);
test("every advertised native destination exists", () => {
  const paths = nativePaths();
  for (const route of inventory.routes)
    if (route.native_route)
      assert.ok(hasNativeRoute(route.native_route, paths), route.native_route);
});
test("web route audit includes public, child and fallback routes", () => {
  assert.deepEqual(
    websitePaths(
      'const routes=[{path:"/login"},{path:"/",children:[{path:"services/:id"},{path:"*"}]}]',
    ),
    ["*", "/", "/login", "/services/:id"],
  );
  assert.equal(hasNativeRoute("/missing-page"), false);
});
const exports = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync(root + "/src/lib/customerForm.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports },
);
const { customerDraft, customerPayload, customerWriteUncertain } = exports;
test("customer editing never imports account-only shared contacts", () => {
  const d = customerDraft({
    first_name: "Alex",
    emails: [{ email: "business@example.com", is_primary: true }],
    phones: [],
    merged_emails: [{ value: "private@example.com", source: "account" }],
  });
  assert.equal(d.emails.length, 1);
  assert.equal(d.emails[0].value, "business@example.com");
});
test("contact validation preserves labels and one primary, rejects duplicates and unreachable customers", () => {
  const d = customerDraft();
  d.first = "  Alex ";
  d.emails = [
    { value: "a@example.com", label: "Work", primary: true },
    { value: "b@example.com", label: "", primary: true },
  ];
  let body = customerPayload(d);
  assert.equal(body.first_name, "Alex");
  assert.equal(body.emails[0].label, "Work");
  assert.equal(body.emails.filter((e) => e.is_primary).length, 1);
  d.emails[1].value = " A@example.com ";
  assert.throws(() => customerPayload(d), /duplicate/);
  d.emails = [];
  assert.throws(() => customerPayload(d), /at least/);
  d.phones = [{ value: "123", label: "", primary: false }];
  assert.throws(() => customerPayload(d), /5–20/);
});
test("unknown save outcomes must not be automatically retried", () => {
  for (const status of [undefined, 408, 500, 503])
    assert.ok(customerWriteUncertain(status));
  for (const status of [400, 403, 409, 422])
    assert.equal(customerWriteUncertain(status), false);
});

const money = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync(root + "/src/lib/money.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports: money },
);
const paymentPolicy = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(root + "/src/lib/paymentPolicyForm.ts", "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports: paymentPolicy },
);
const service = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync(root + "/src/lib/serviceForm.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  {
    exports: service,
    require: (key) => (key === "./paymentPolicyForm" ? paymentPolicy : money),
  },
);
const { servicePayload, emptyService } = service;
const form = {
  ...emptyService,
  name: "Haircut",
  tax: "txcd_20030000",
  price: "25.50",
};
test("appointment creation omits class billing and converts money exactly", () => {
  const body = servicePayload(
    { ...form, billing: "COURSE", sessions: "5", noShow: "12.30" },
    false,
  );
  assert.equal(body.price_cents, 2550);
  assert.equal(body.no_show_fee, 12.3);
  assert.equal(body.class_billing_mode, null);
  assert.equal(body.default_capacity, null);
  assert.equal(body.class_sessions_per_cycle, null);
});
test("class billing validates course counts and strips hidden membership values", () => {
  assert.throws(() =>
    servicePayload({ ...form, billing: "COURSE", sessions: "53" }, true),
  );
  assert.throws(() =>
    servicePayload({ ...form, billing: "COURSE", sessions: "" }, true),
  );
  const course = servicePayload(
    { ...form, billing: "COURSE", sessions: "6", trial: "20", commitment: "6" },
    true,
  );
  assert.equal(course.class_sessions_per_cycle, 6);
  assert.equal(course.class_trial_days, 0);
  assert.equal(course.class_minimum_commitment_cycles, 0);
  const member = servicePayload(
    { ...form, billing: "MEMBERSHIP", sessions: "", interval: "WEEK" },
    true,
  );
  assert.equal(member.class_sessions_per_cycle, null);
  assert.equal(member.class_billing_interval, "WEEK");
});
test("service amounts, ranges and integer fields reject malformed values", () => {
  for (const patch of [
    { price: "1e5" },
    { price: "1.234" },
    { price: "99999999" },
    { duration: "1.5" },
    { capacity: "1" },
    { tax: "" },
    { display: "RANGE", upper: "20" },
  ])
    assert.throws(() => servicePayload({ ...form, ...patch }, true));
  assert.equal(
    servicePayload({ ...form, display: "RANGE", upper: "30" }, false)
      .price_upper_cents,
    3000,
  );
});

const branch = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync(root + "/src/lib/branchForm.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  {
    exports: branch,
    require: (key) => (key === "./paymentPolicyForm" ? paymentPolicy : money),
    URL,
  },
);
const { branchPayload, branchDraft } = branch;
const baseBranch = { ...branchDraft(), name: "Downtown" };
test("branch policies distinguish zero fee from inheritance and enforce missing defaults", () => {
  assert.throws(
    () =>
      branchPayload(baseBranch, {
        no_show_fee: false,
        cancellation_tiers: true,
      }),
    /no-show/,
  );
  assert.throws(
    () =>
      branchPayload(
        { ...baseBranch, no_show_fee: "0" },
        { no_show_fee: false, cancellation_tiers: false },
      ),
    /cancellation/,
  );
  const b = branchPayload(
    {
      ...baseBranch,
      no_show_fee: "0",
      tiers: [{ label: "Standard", hours: "24", refund: "100" }],
    },
    { no_show_fee: false, cancellation_tiers: false },
  );
  assert.equal(b.no_show_fee, 0);
  assert.equal(b.cancellation_tiers[0].refund_pct, 100);
  assert.equal(branchPayload(baseBranch).no_show_fee, null);
});
test("branch hours reject reversed and overlapping ranges, allow adjacent shifts", () => {
  const draft = {
    ...baseBranch,
    customHours: true,
    hours: {
      1: [
        { start: "09:00", end: "12:00" },
        { start: "12:00", end: "17:00" },
      ],
    },
  };
  assert.equal(branchPayload(draft).opening_hours["1"].length, 2);
  assert.equal(branchPayload(draft).opening_hours["0"].length, 0);
  for (const ranges of [
    [{ start: "17:00", end: "09:00" }],
    [
      { start: "09:00", end: "12:00" },
      { start: "11:00", end: "15:00" },
    ],
    [{ start: "25:00", end: "26:00" }],
  ])
    assert.throws(() => branchPayload({ ...draft, hours: { 1: ranges } }));
  assert.equal(
    branchPayload({ ...draft, customHours: false }).opening_hours,
    null,
  );
});
test("branch form rejects invalid time zones and unsafe map links", () => {
  assert.throws(() => branchPayload({ ...baseBranch, timezone: "Not/AZone" }));
  assert.throws(() =>
    branchPayload({ ...baseBranch, address_url: "javascript:alert(1)" }),
  );
  assert.throws(() => branchPayload({ ...baseBranch, state: "New York" }));
});

test("service edits leave price, lifecycle, format and unedited policy fields alone", () => {
  const patch = service.servicePatch(
    { ...form, name: "New name" },
    form,
    false,
  );
  assert.deepEqual(JSON.parse(JSON.stringify(patch)), { name: "New name" });
  assert.deepEqual(Object.keys(service.servicePatch(form, form, false)), []);
  const hostile = service.servicePatch(
    { ...form, price: "90", active: false },
    form,
    false,
  );
  assert.deepEqual(Object.keys(hostile), []);
});
test("changing class billing clears incompatible old cycle fields without resetting proration", () => {
  const initial = {
    ...form,
    billing: "MEMBERSHIP",
    interval: "MONTH",
    sessions: "8",
    trial: "10",
    commitment: "3",
  };
  const patch = service.servicePatch(
    { ...initial, billing: "PER_SESSION" },
    initial,
    true,
  );
  assert.equal(patch.class_billing_mode, "PER_SESSION");
  assert.equal(patch.class_sessions_per_cycle, null);
  assert.equal(patch.class_billing_interval, null);
  assert.equal(patch.class_trial_days, 0);
  assert.equal(patch.class_minimum_commitment_cycles, 0);
  assert.equal(Object.hasOwn(patch, "class_allow_proration"), false);
});
test("switching price display off a range clears the old upper bound", () => {
  const initial = { ...form, display: "RANGE", upper: "40.00" };
  const patch = service.servicePatch(
    { ...initial, display: "EXACT" },
    initial,
    false,
  );
  assert.equal(patch.price_display_mode, "EXACT");
  assert.equal(patch.price_upper_cents, null);
  assert.equal(Object.hasOwn(patch, "price_cents"), false);
});

test("validation reveals the tab containing the invalid field", () => {
  for (const [patch, section] of [
    [{ duration: "0" }, "details"],
    [{ tax: "" }, "pricing"],
    [{ price: "1.234" }, "pricing"],
    [{ noShow: "bad" }, "rules"],
    [{ capacity: "1" }, "billing"],
    [{ notice: "99999" }, "billing"],
  ]) {
    assert.throws(
      () => servicePayload({ ...form, ...patch }, true),
      (e) => e.section === section,
    );
  }
});

test("customer create parity keeps status, skips blank contacts and invites only with an email", () => {
  const draft = customerDraft();
  draft.first = "Alex";
  draft.phones = [{ value: "5551234567", label: "", primary: true }];
  draft.emails = [{ value: "   ", label: "", primary: true }];
  let body = exports.customerEditorPayload(draft, false, true, false);
  assert.equal(body.is_active, false);
  assert.equal(body.send_invite, false);
  assert.equal(body.force, false);
  draft.emails[0].value = "alex@example.com";
  body = exports.customerEditorPayload(draft, true, true, true);
  assert.equal(body.send_invite, true);
  assert.equal(body.force, true);
  assert.equal(
    exports.customerEditorPayload(draft, true, false, false).send_invite,
    false,
  );
  draft.emails[0].value = "invalid";
  assert.throws(
    () => exports.customerEditorPayload(draft, true, true, false),
    /valid email/,
  );
});
test("customer suggestions prioritize full identity signals and ignore short names", () => {
  const draft = customerDraft();
  draft.first = "Al";
  assert.equal(exports.customerSearchTerms(draft).length, 0);
  draft.first = "Alex";
  draft.phones = [{ value: "5551234567" }];
  draft.emails = [{ value: "alex@example.com" }];
  assert.equal(
    JSON.stringify(exports.customerSearchTerms(draft)),
    JSON.stringify(["5551234567", "alex@example.com", "Alex"]),
  );
});
const history = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(root + "/src/lib/bookingHistory.ts", "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports: history },
);
test("booking history displays money, changes, localized dates and add-on details", () => {
  const show = (key, value) =>
    history.historyValue(
      key,
      value,
      "USD",
      "America/New_York",
      "en-US",
      (x) => x,
    );
  assert.equal(
    show("amount_cents", { from: 5000, to: 6500 }),
    "$50.00 → $65.00",
  );
  assert.equal(show("currency", "USD"), "USD");
  assert.equal(show("no_show_fee_cents_snapshot", 1250), "$12.50");
  assert.equal(show("amount_cents", { from: null, to: 500 }), "— → $5.00");
  assert.equal(show("enabled", false), "No");
  assert.equal(show("status", "IN_PROGRESS"), "In progress");
  assert.match(show("starts_at", "2026-10-09T14:00:00Z"), /10:00/);
  assert.equal(
    show("addons", [{ name: "Wash", price_cents: 1000, duration_minutes: 15 }]),
    "Wash (+15 min, +$10.00)",
  );
});

test('new services require an explicit price while an intentional zero remains valid',()=>{
 assert.equal(emptyService.price,'');
 assert.throws(()=>servicePayload({...emptyService,name:'Manicure',tax:'txcd_20030000'},false),/valid amount/);
 assert.equal(servicePayload({...emptyService,name:'Free consultation',tax:'txcd_20030000',price:'0'},false).price_cents,0);
});
