import normalizeColor from "@react-native/normalize-colors";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function fixture({ writeFails = false, refreshFails = false, queryError = null, noData = false } = {}) {
  const events = [], errors = [];
  let cursor = 0; const hooks = [];
  let finishRefresh;
  const org = { id: "org" }, user = { id: "user" };
  const state = { organization: org, mode: "management" };
  const store = Object.assign((select) => select(state), { getState: () => state });
  const session = Object.assign((select) => select({ user }), { getState: () => ({ user }) });
  const items = [{ id: "a", name: "A", sort_order: 0 }, { id: "b", name: "B", sort_order: 1 }];
  const api = {
    get: async () => ({ data: items }),
    put: async (_url, body) => {
      events.push(["write", body]);
      if (writeFails) throw Error("write failed");
      return { data: {} };
    },
  };
  const query = {
    data: noData ? undefined : items,
    error: queryError,
    refetch: async (options) => {
      events.push(["refresh", options]);
      if (refreshFails) throw Error("refresh failed");
      await new Promise((resolve) => { finishRefresh = resolve; });
    },
  };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    react: { useState: (v) => { const i=cursor++; if (!(i in hooks)) hooks[i]=v; return [hooks[i], value => { hooks[i]=value; }]; } },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { processColor: normalizeColor, Image: "Image", Pressable: "Pressable", View: "View" },
    axios: { create: () => ({}), isAxiosError: (error) => !!error?.isAxiosError },
    "lucide-react-native": {},
    "@tanstack/react-query": { useQuery: () => query },
    "../lib/organizations": { useOrganization: store, permits: () => true },
    "../lib/session": { api, useSession: session, errorText: (error) => error.message },
    "../lib/validationError": { LocalValidationError: Error },
    "../lib/i18n": { useT: () => (text) => text },
    "../design/theme": { useTheme: () => ({ colors: {} }) },
    "../hooks/useWorkspaceAction": { useWorkspaceAction: () => ({
      run: async (fn) => { try { return await fn(); } catch (error) { errors.push(error.message); } },
    }) },
    "../components/ui": { Screen:"Screen", Card:"Card", Label:"Label", Muted:"Muted", Button:"Button" },
    "../components/PageElements": { ErrorState: "ErrorState", EmptyState: "EmptyState" },
    "../components/ReorderablePhotos": { ReorderablePhotos: "ReorderablePhotos" },
  };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync("src/app/categories.tsx", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports, require: (key) => {
    if (key in deps) return deps[key];
    if (key.startsWith("../components/") || ["../lib/pickImage", "../lib/imageUpload", "../hooks/useUnsavedChanges", "../lib/unsavedChanges"].includes(key)) return {};
    throw Error(key);
  } });
  const child = exports.default().props.children;
  let tree;
  const render = () => { cursor=0; tree=child.type(child.props); return tree; };
  render();
  function find(n, type = "ReorderablePhotos") {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.map((node) => find(node, type)).find(Boolean);
    return n.type === type ? n : find(n.props?.children, type);
  }
  return { reorder: find(tree)?.props.onReorder, node: (type) => find(render(), type), events, errors, finish: () => finishRefresh() };
}
const tick = () => new Promise((resolve) => setImmediate(resolve));
test("category reorder waits for the authoritative refresh before ending the drop", async () => {
  const f = fixture();
  let done = false;
  const save = f.reorder(["b", "a"], ["a", "b"]).then(() => { done = true; });
  await tick();
  assert.equal(JSON.stringify(f.events.map(([kind]) => kind)), '["write","refresh"]');
  assert.equal(f.events[1][1].throwOnError, true);
  assert.equal(done, false);
  f.finish();
  await save;
  assert.equal(done, true);
});
test("category refresh failure is handled as part of the guarded mutation", async () => {
  const f = fixture({ refreshFails: true });
  await f.reorder(["b", "a"], ["a", "b"]);
  assert.deepEqual(f.errors, ["refresh failed"]);
});
test("refused category writes do not refresh or repeat the mutation", async () => {
  const f = fixture({ writeFails: true });
  await f.reorder(["b", "a"], ["a", "b"]);
  assert.equal(f.events.length, 1);
  assert.deepEqual(f.errors, ["write failed"]);
});


test("category refresh error retains loaded rows and exposes retry", async () => {
  const f = fixture({ queryError: Error("network"), refreshFails: true });
  assert.equal(f.node("ErrorState").props.message, "network");
  assert.deepEqual(Array.from(f.node("ReorderablePhotos").props.keys), ["a", "b"]);
  assert.equal(f.node("EmptyState"), undefined);
  assert.equal(typeof f.node("ErrorState").props.onRetry, "function");
});

test("category initial failure never displays a misleading empty state", () => {
  const f = fixture({ queryError: Error("network"), noData: true });
  assert.ok(f.node("ErrorState"));
  assert.equal(f.node("ReorderablePhotos"), undefined);
  assert.equal(f.node("EmptyState"), undefined);
});

for (const status of [401, 403]) {
  test(`category ${status} response hides cached rows`, () => {
    const f = fixture({ queryError: { isAxiosError: true, response: { status }, message: "Access denied" } });
    assert.ok(f.node("ErrorState"));
    assert.equal(f.node("ReorderablePhotos"), undefined);
    assert.equal(f.node("EmptyState"), undefined);
  });
}

test('category drag retains the refresh-control host and suppresses refresh until released',()=>{
 const f=fixture();assert.equal(typeof f.node('Screen').props.onRefresh,'function');
 f.node('ReorderablePhotos').props.onDragging(true);
 const dragging=f.node('Screen');assert.equal(typeof dragging.props.onRefresh,'function');dragging.props.onRefresh();
 assert.equal(f.events.length,0);
 f.node('ReorderablePhotos').props.onDragging(false);f.node('Screen').props.onRefresh();
 assert.equal(f.events.filter(([kind])=>kind==='refresh').length,1);f.finish();
});
test('category read failures keep pull-to-refresh usable for recovery',()=>{
 const f=fixture({queryError:Error('Offline')});const screen=f.node('Screen');
 assert.equal(typeof screen.props.onRefresh,'function');screen.props.onRefresh();assert.equal(f.events.filter(([kind])=>kind==='refresh').length,1);f.finish();
});
