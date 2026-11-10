import normalizeColor from "@react-native/normalize-colors";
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
function fixture({ creating = false, refreshFails = false, color = "#123456" } = {}) {
  let cursor = 0, draft, closed = 0;
  const guard = loadGuard();
  const hooks = [], writes = [];
  const category = { id: "cat-a", name: "Hair", color, image_url: "/photo" };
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
    "react-native": { processColor: normalizeColor, Image: "Image", View: "View", Pressable: "Pressable" },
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
    "../lib/validationError": { LocalValidationError: Error },
    "../components/PageElements": {Tabs:"Tabs",ErrorState:"ErrorState"},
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
  return { props, render, node, writes, guard, get closed() { return closed; }, get draft() { return draft; } };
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


test("editing a category preserves named colors accepted by the website and API", async () => {
  const f = fixture({ color: "violet" });
  assert.equal(f.node("Field", "Color").props.maxLength, 20);
  f.node("Field", "Name").props.onChangeText("Hair updated");
  assert.equal(Boolean(f.node("Button", "Save").props.disabled), false);
  await f.node("Button", "Save").props.onPress();
  assert.equal(f.writes[0].body.color, "violet");
  assert.equal(f.writes[0].body.name, "Hair updated");
});

test("category colors beyond the API limit keep Save disabled", () => {
  const f = fixture();
  f.node("Field", "Color").props.onChangeText("a".repeat(21));
  assert.equal(f.node("Button", "Save").props.disabled, true);
});


test("category read failure retains fields, blocks direct save/media and recovers inside sheet", async () => {
 const f=fixture();f.node("Field","Name").props.onChangeText("Unsaved category");
 f.props.loadError="Offline";let retried=0;f.props.refresh=async()=>{retried++;f.props.loadError=undefined;};
 assert.equal(f.node("Field","Name").props.value,"Unsaved category");
 assert.equal(f.node("Field","Name").props.editable,false);
 f.node("Button","Save").props.onPress();assert.equal(f.writes.length,0);
 await assert.rejects(f.node("EntityImage").props.authorize(),/Offline/);
 await assert.rejects(f.node("EntityImage").props.removeImage(),/Offline/);
 f.node("ErrorState").props.onRetry();await tick();assert.equal(retried,1);
 assert.equal(f.node("Field","Name").props.value,"Unsaved category");
 assert.equal(f.node("Button","Save").props.disabled,false);
});

test('invalid category color is explained and cannot be saved; valid named and hex colors remain supported',async()=>{
 const f=fixture();f.node('Field','Color').props.onChangeText('not-a-color');assert.equal(f.node('Button','Save').props.disabled,true);assert.ok(f.node('Field','Color').props.helperText);await f.node('Button','Save').props.onPress();assert.equal(f.writes.length,0);
 for(const color of ['rebeccapurple','#112233','rgba(1,2,3,.5)']){f.node('Field','Color').props.onChangeText(color);assert.equal(f.node('Button','Save').props.disabled,false);}
});
