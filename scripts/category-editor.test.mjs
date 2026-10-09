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
function fixture({ creating = false, refreshFails = false } = {}) {
  let cursor = 0, draft, closed = 0;
  const guard = loadGuard();
  const hooks = [], writes = [];
  const category = { id: "cat-a", name: "Hair", color: "#123456", image_url: "/photo" };
  const state = { mode: "management", organization: { id: "org-a" } };
  const user = { id: "user-a" };
  const api = {
    patch: async (url, body) => { writes.push({ url, body }); return { data: category }; },
    post: async (url, body) => { writes.push({ url, body }); return { data: category }; },
  };
  const action = { org: state.organization, user, run: async (fn) => fn() };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    react: { useState: (init) => {
      const i = cursor++;
      if (!(i in hooks)) hooks[i] = typeof init === "function" ? init() : init;
      return [hooks[i], (value) => { hooks[i] = value; }];
    } },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { Image: "Image", View: "View", Pressable: "Pressable" },
    axios: { create: () => ({}) },
    "lucide-react-native": {},
    "@tanstack/react-query": {},
    "../lib/organizations": { useOrganization: { getState: () => state }, permits: () => true },
    "../lib/session": { api, useSession: { getState: () => ({ user }) }, errorText: (_e, fallback) => fallback },
    "../lib/i18n": { useT: () => (s) => s },
    "../design/theme": { useTheme: () => ({ colors: {} }) },
    "../hooks/useWorkspaceAction": { useWorkspaceAction: () => action },
    "../hooks/useUnsavedChanges": { useUnsavedChanges: (value, busy) => { draft = value; guard.registerDraft("draft", value !== null, busy); return "draft"; } },
    "../lib/unsavedChanges": guard,
    "../lib/pickImage": { pickImage: async () => ({ uri: "file:photo", metadata: {}, bytes: [] }) },
    "../lib/imageUpload": { imageUpload: () => ({ run: async () => { throw Error("upload lost"); } }) },
    "../lib/validationError": {},
    "../components/ui": { Button: "Button", Label: "Label", Muted: "Muted" },
  };
  const exports = {};
  // Export the actual private editor for isolated lifecycle tests; production code is unchanged.
  const source = readFileSync("src/app/categories.tsx", "utf8") + "\nexport { CategoryEditor };";
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports, require: (key) => {
    if (key in deps) return deps[key];
    if (key.startsWith("../components/")) {
      const name = key.split("/").at(-1);
      return { [name]: name };
    }
    throw Error(key);
  } });
  const props = {
    category: creating ? undefined : category,
    refresh: async () => { if (refreshFails) throw Error("refresh failed"); },
    onClose() { closed++; },
  };
  const render = () => { cursor = 0; return exports.CategoryEditor(props); };
  const node = (type, label) => nodes(render()).find((n) => n.type === type && (!label || n.props.label === label));
  return { render, node, writes, guard, get closed() { return closed; }, get draft() { return draft; } };
}

test("inline category image removal uses the category endpoint without changing form fields", async () => {
  const f = fixture();
  const image = f.node("EntityImage");
  assert.equal(typeof image.props.removeImage, "function");
  await image.props.authorize();
  await image.props.removeImage();
  assert.equal(JSON.stringify(f.writes), '[{"url":"/orgs/org-a/service-categories/cat-a","body":{"image_url":null}}]');
});

for (const label of ["Name", "Color"]) {
  test(`editing ${label} after a partial category save restores the unsaved-changes guard`, async () => {
    const f = fixture({ creating: true });
    f.node("Field", "Name").props.onChangeText("Hair");
    await f.node("Button", "Category image").props.onPress();
    f.node("Button", "Save").props.onPress();
    await tick();
    f.render();
    assert.equal(f.draft, null);
    assert.ok(f.node("EntityImage"), "created category retained after failed photo upload");
    f.node("Field", label).props.onChangeText(label === "Name" ? "New name" : "#112233");
    f.render();
    assert.notEqual(f.draft, null);
    assert.equal(f.writes.length, 1, "no duplicate category creation");
    f.node("Field", label).props.onChangeText(label === "Name" ? "Hair" : "#6366f1");
    f.render();
    assert.equal(f.draft, null, "returning to committed fields clears the draft");
  });
}

test("refresh failure after a category photo failure is caught and shown", async () => {
  const f = fixture({ creating: true, refreshFails: true });
  f.node("Field", "Name").props.onChangeText("Hair");
  await f.node("Button", "Category image").props.onPress();
  f.node("Button", "Save").props.onPress();
  await tick();
  assert.ok(nodes(f.render()).some((n) => typeof n.props?.children === "string" && n.props.children.includes("Unable to load. Try again.")));
  assert.equal(f.writes.length, 1);
});

for (const method of ["close icon", "Cancel"]) {
  test(`category ${method} protects an image draft even when text fields are unchanged`, () => {
    const f = fixture();
    f.guard.registerDraft("image", true, false);
    const attempt = () => {
      if (method === "Cancel") f.node("Button", "Cancel").props.onPress();
      else {
        const sheet = f.node("Sheet");
        if (sheet.props.beforeClose) sheet.props.beforeClose(sheet.props.onClose);
        else sheet.props.onClose();
      }
    };
    attempt();
    assert.equal(f.closed, 0);
    assert.ok(f.guard.useUnsavedStore.getState().pending);
    f.guard.cancelLeave();
    assert.equal(f.closed, 0);
    attempt();
    f.guard.confirmLeave();
    assert.equal(f.closed, 1);
  });
}
