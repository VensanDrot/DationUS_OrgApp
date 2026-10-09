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
    },
  );
  return exports;
}
test("native background pauses query focus, foreground restores it, and listener is removed", () => {
  const events = [];
  let listener;
  let removed = false;
  const { bindNativeQueryFocus } = load("src/lib/queryFocus.ts", {
    "react-native": {
      Platform: { OS: "ios" },
      AppState: {
        currentState: "background",
        addEventListener: (name, callback) => {
          assert.equal(name, "change");
          listener = callback;
          return {
            remove: () => {
              removed = true;
            },
          };
        },
      },
    },
    "@tanstack/react-query": {
      focusManager: { setFocused: (value) => events.push(value) },
    },
  });
  const cleanup = bindNativeQueryFocus();
  listener("active");
  listener("inactive");
  cleanup();
  assert.deepEqual(events, [false, true, false, undefined]);
  assert.equal(removed, true);
});
test("web keeps React Query's browser focus detection", () => {
  const { bindNativeQueryFocus } = load("src/lib/queryFocus.ts", {
    "react-native": { Platform: { OS: "web" }, AppState: {} },
    "@tanstack/react-query": {
      focusManager: {
        setFocused: () => assert.fail("native focus override on web"),
      },
    },
  });
  assert.equal(bindNativeQueryFocus(), undefined);
});
const jsx = (type, props, key) => ({ type, props, key });
const user = { id: "user-a" };
let org = { id: "org-a" },
  worker = { id: "org-a", worker_id: "worker-a" };
const gateDeps = {
  react: { Fragment: "Fragment" },
  "react/jsx-runtime": { jsx, jsxs: jsx },
  "expo-router": { Redirect: "Redirect" },
  "../lib/session": { useSession: (fn) => fn({ user }) },
  "../lib/organizations": {
    permits: () => true,
    useOrganization: (fn) =>
      fn
        ? fn({ organization: org, mode: "management" })
        : { mode: "worker", workerOrganization: worker },
  },
  "./ui": { Screen: "Screen", Title: "Title" },
  "../lib/i18n": { useT: () => (s) => s },
};
test("organization and worker scope changes remount protected forms; same scope preserves them", () => {
  const { OrganizationGate } = load(
    "src/components/OrganizationGate.tsx",
    gateDeps,
  );
  const { WorkerGate } = load("src/components/WorkerGate.tsx", gateDeps);
  const render = () =>
    OrganizationGate({ permissions: [], children: "form" }).key;
  const first = render();
  org = { id: "org-a", company_name: "renamed" };
  assert.equal(render(), first);
  org = { id: "org-b" };
  assert.notEqual(render(), first);
  const workerKey = WorkerGate({ children: "form" }).key;
  worker = { ...worker, worker_id: "worker-b" };
  assert.notEqual(WorkerGate({ children: "form" }).key, workerKey);
});
test("picker sheet applies the selection only after dismissal, and busy sheets refuse it", () => {
  let pending;
  const calls = [];
  const { Sheet } = load("src/components/Sheet.tsx", {
    react: { useContext: () => null, useLayoutEffect() {}, useRef: value => ({ current: value }) },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      Modal: "Modal",
      KeyboardAvoidingView: "Keyboard",
      Platform: { OS: "ios" },
      View: "View",
      ScrollView: "ScrollView",
      Animated: { View: "Animated" },
      Pressable: "Pressable",
      useWindowDimensions: () => ({ height: 844 }),
    },
    "react-native-safe-area-context": {
      useSafeAreaInsets: () => ({ top: 50, bottom: 34 }),
    },
    "lucide-react-native": { X: "X" },
    "../design/theme": { useTheme: () => ({ colors: {} }), fonts: {} },
    "./ui": { Label: "Label" },
    "../lib/i18n": { useT: () => (s) => s },
    "../design/motion": {
      useOverlayMotion: () => ({
        enter() {},
        progress: { interpolate: (v) => v },
        exit: (done) => {
          if (!pending) pending = done;
        },
      }),
    },
  });
  const sheet = Sheet({
    title: "Time",
    onClose: () => calls.push("closed"),
    children: (dismiss) => ({ dismiss }),
  });
  const panel = sheet.props.children.props.children[1];
  const { dismiss } = panel.props.children[1].props.children;
  dismiss(() => calls.push("selected"));
  dismiss(() => calls.push("duplicate"));
  assert.deepEqual(calls, []);
  pending();
  assert.deepEqual(calls, ["closed", "selected"]);
  pending = undefined;
  let approve;
  const guarded = Sheet({
    title: "Translation",
    onClose: () => calls.push("guarded-close"),
    beforeClose: (dismiss) => {
      approve = dismiss;
    },
    children: "editor",
  });
  guarded.props.onRequestClose();
  assert.equal(
    pending,
    undefined,
    "asking to discard must not fade out the editor",
  );
  guarded.props.onRequestClose();
  approve();
  assert.equal(typeof pending, "function");
  pending();
  assert.equal(calls.at(-1), "guarded-close");
  pending = undefined;
  const busy = Sheet({
    title: "Save",
    busy: true,
    onClose: () => assert.fail("closed while saving"),
    children: "form",
  });
  busy.props.onRequestClose();
  assert.equal(pending, undefined);
});
