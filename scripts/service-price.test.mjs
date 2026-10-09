import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { create } from "zustand";
const tick = () => new Promise((resolve) => setImmediate(resolve));
const nodes = (n) => !n || typeof n !== "object" ? [] : Array.isArray(n) ? n.flatMap(nodes) : [n, ...nodes(n.props?.children)];
function loadGuard() {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/unsavedChanges.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports, require: () => ({ create }) });
  return exports;
}
function fixture({ edited = true } = {}) {
  const guard = loadGuard();
  let cursor = 0, finish;
  const hooks = [], writes = [];
  const state = { mode: "management", organization: { id: "org-a", allowed: true } };
  const session = { user: { id: "user-a" } };
  const jsx = (type, props) => ({ type, props });
  const store = (value) => Object.assign((select) => select(value), { getState: () => value });
  const deps = {
    react: {
      useState: (initial) => { const i = cursor++; if (!(i in hooks)) hooks[i] = initial; return [hooks[i], (v) => { hooks[i] = v; }]; },
      useRef: (initial) => { const i = cursor++; return hooks[i] ??= { current: initial }; },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { View: "View" },
    "@tanstack/react-query": { useQueryClient: () => ({ invalidateQueries: async () => {} }) },
    "./ui": { Button: "Button", Card: "Card", Label: "Label", Muted: "Muted" },
    "./Field": { Field: "Field" },
    "./Sheet": { Sheet: "Sheet" },
    "./SheetPresence": { SheetPresence: "Presence" },
    "../hooks/useUnsavedChanges": { useUnsavedChanges(value, busy) { guard.registerDraft("price", value !== null, busy); return "price"; } },
    "../lib/unsavedChanges": guard,
    "../lib/organizations": { useOrganization: store(state), permits: (org) => org.allowed },
    "../lib/session": { useSession: store(session), errorText: (_e, fallback) => fallback, api: { post: async (url, body) => { writes.push({ url, body }); return new Promise((resolve) => { finish = resolve; }); } } },
    "../lib/money": { parseUsd: (s) => Number(s) * 100 },
    "../lib/customerForm": { customerWriteUncertain: () => true },
    "../lib/toast": { showSuccess() {} },
    "../lib/i18n": { useT: () => (s) => s },
    "../lib/preferences": { usePreferences: (select) => select({ locale: "en-US" }) },
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync("src/components/ServicePrice.tsx", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports, require: (key) => { if (!(key in deps)) throw Error(key); return deps[key]; } });
  const render = () => { cursor = 0; return exports.ServicePrice({ service: { id: "s", base_currency: "USD", base_price_cents: 1000 }, reload: async () => {} }); };
  const node = (type, label) => nodes(render()).find((n) => n.type === type && n.props.label === label);
  node("Button", "Change price").props.onPress();
  if (edited) {
    node("Field", "Base price (USD)").props.onChangeText("15.00");
    node("Field", "Reason").props.onChangeText("Updated rate");
  }
  return { node, state, session, writes, guard, render, finish: () => finish?.() };
}
test("a double tap writes one service price before React rerenders", async () => {
  const f = fixture();
  const save = f.node("Button", "Save changes").props.onPress;
  save(); save();
  assert.equal(f.writes.length, 1);
  f.finish();
  await tick();
});
for (const change of ["workspace", "account", "permission", "mode"]) {
  test(`price save rechecks ${change} after the editor was opened`, async () => {
    const f = fixture();
    const save = f.node("Button", "Save changes").props.onPress;
    if (change === "workspace") f.state.organization = { id: "other", allowed: true };
    if (change === "account") f.session.user = { id: "other" };
    if (change === "permission") f.state.organization.allowed = false;
    if (change === "mode") f.state.mode = "worker";
    save();
    assert.equal(f.writes.length, 0);
    await tick();
  });
}

test("closing an edited price asks before discarding and does not approve other drafts", () => {
  const f = fixture();
  f.guard.registerDraft("service-details", true, false);
  const attempt = () => {
    const sheet = f.node("Sheet");
    if (sheet.props.beforeClose) sheet.props.beforeClose(sheet.props.onClose);
    else sheet.props.onClose();
  };
  attempt();
  assert.ok(f.node("Sheet"));
  assert.ok(f.guard.useUnsavedStore.getState().pending);
  f.guard.cancelLeave();
  assert.ok(f.node("Sheet"));
  attempt();
  f.guard.confirmLeave();
  assert.equal(f.node("Sheet"), undefined);
  assert.equal(f.guard.useUnsavedStore.getState().entries["service-details"].approved, undefined);
});
test("opening a price editor without edits does not register an unsaved draft", () => {
  const f = fixture({ edited: false });
  f.render();
  assert.equal(f.guard.useUnsavedStore.getState().entries.price.dirty, false);
  const sheet = f.node("Sheet");
  if (sheet.props.beforeClose) sheet.props.beforeClose(sheet.props.onClose);
  else sheet.props.onClose();
  assert.equal(f.node("Sheet"), undefined);
  assert.equal(f.guard.useUnsavedStore.getState().pending, null);
});
