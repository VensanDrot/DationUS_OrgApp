import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function fixture({ writeFails = false, refreshFails = false } = {}) {
  const events = [], errors = [];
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
    data: items,
    refetch: async (options) => {
      events.push(["refresh", options]);
      if (refreshFails) throw Error("refresh failed");
      await new Promise((resolve) => { finishRefresh = resolve; });
    },
  };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    react: { useState: (v) => [v, () => {}] },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { Image: "Image", Pressable: "Pressable", View: "View" },
    axios: { create: () => ({}) },
    "lucide-react-native": {},
    "@tanstack/react-query": { useQuery: () => query },
    "../lib/organizations": { useOrganization: store, permits: () => true },
    "../lib/session": { api, useSession: session },
    "../lib/validationError": { LocalValidationError: Error },
    "../lib/i18n": { useT: () => (text) => text },
    "../design/theme": { useTheme: () => ({ colors: {} }) },
    "../hooks/useWorkspaceAction": { useWorkspaceAction: () => ({
      run: async (fn) => { try { return await fn(); } catch (error) { errors.push(error.message); } },
    }) },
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
  const tree = child.type(child.props);
  function find(n) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.map(find).find(Boolean);
    return n.type === "ReorderablePhotos" ? n : find(n.props?.children);
  }
  return { reorder: find(tree).props.onReorder, events, errors, finish: () => finishRefresh() };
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
