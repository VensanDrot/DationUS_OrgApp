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
      setTimeout: deps.__setTimeout ?? setTimeout,
      clearTimeout: deps.__clearTimeout ?? clearTimeout,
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
  let fontScale = 1;
  let cleanup;
  const timers = new Map(); let timerId = 0;
  const calls = [];
  const refs = []; let refIndex = 0;
  const state = [];
  let stateIndex = 0;
  const { Sheet: RenderSheet } = load("src/components/Sheet.tsx", {
    __setTimeout: fn => { timers.set(++timerId, fn); return timerId; },
    __clearTimeout: id => timers.delete(id),
    react: { useContext: () => null, useLayoutEffect(fn, deps) { if (!deps.length && !cleanup) cleanup = fn(); }, useRef: value => refs[refIndex++] ?? (refs[refIndex - 1] = { current: value }), useState(value) { const index = stateIndex++; if (!(index in state)) state[index] = value; return [state[index], next => { state[index] = typeof next === "function" ? next(state[index]) : next; }]; } },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      Modal: "Modal",
      KeyboardAvoidingView: "Keyboard",
      Platform: { OS: "ios" },
      View: "View",
      ScrollView: "ScrollView",
      Animated: { View: "Animated" },
      Pressable: "Pressable",
      useWindowDimensions: () => ({ height: 844, fontScale }),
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
        // The exit flag remains true throughout a delayed native dismissal.
        isClosing: true,
        enter() {},
        progress: { interpolate: (v) => v },
        exit: (done) => {
          if (!pending) pending = done;
        },
      }),
    },
  });
  const Sheet = props => { stateIndex = 0; refIndex = 0; return RenderSheet(props); };
  const sheet = Sheet({
    title: "Time",
    onClose: () => calls.push("closed"),
    children: (dismiss) => ({ dismiss }),
  });
  fontScale = 3;
  const enlarged = Sheet({ title: "Booked appointment value", onClose() {}, children: "Explanation" });
  const enlargedPanel = enlarged.props.children.props.children[1];
  assert.equal(enlargedPanel.props.children[0].props.children[0], false);
  assert.equal(enlargedPanel.props.children[1].props.children[0].props.children, "Booked appointment value");
  assert.equal(enlargedPanel.props.children[1].props.children[1], "Explanation");
  fontScale = 1;
  const panel = sheet.props.children.props.children[1];
  const { dismiss } = panel.props.children[1].props.children[1];
  dismiss(() => calls.push("selected"));
  dismiss(() => calls.push("duplicate"));
  assert.deepEqual(calls, []);
  pending();
  assert.deepEqual(calls, [], "animation completion must wait for native iOS dismissal");
  const dismissed = Sheet({ title: "Time", onClose() {}, children: "editor" });
  assert.equal(dismissed.props.visible, false);
  dismissed.props.onDismiss();
  assert.deepEqual(calls, ["closed", "selected"]);
  dismissed.props.onDismiss();
  assert.deepEqual(calls, ["closed", "selected"], "duplicate native dismissal must not repeat a handoff");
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
  const stalled = Sheet({ title: "Stalled", onClose: () => calls.push("fallback-close"), children: dismiss => ({ dismiss }) });
  stalled.props.children.props.children[1].props.children[1].props.children[1].dismiss(() => calls.push("late-handoff"));
  pending();
  assert.equal(timers.size, 1);
  const fallback = [...timers.values()][0]; timers.clear(); fallback();
  assert.notEqual(calls.at(-1), "fallback-close");
  stalled.props.onDismiss();
  assert.deepEqual(calls.slice(-2), ["fallback-close", "late-handoff"]);
  const count = calls.length; stalled.props.onDismiss(); fallback();
  assert.equal(calls.length, count);
  pending = undefined;
  const cancelled = Sheet({title: "Cancel waiting", onClose: () => calls.push("cancel-close"), children: dismiss => ({dismiss})});
  cancelled.props.children.props.children[1].props.children[1].props.children[1].dismiss(() => assert.fail("cancelled handoff"));
  pending(); const cancelTimer = [...timers.values()][0]; timers.clear(); cancelTimer();
  stateIndex = 0; refIndex = 0;
  const waitingTree = RenderSheet({title: "Cancel waiting", onClose: () => calls.push("cancel-close"), children: "content"});
  assert.equal(waitingTree.type, "Modal", "recovery must not add another root overlay");
  const nativeContainer = waitingTree.props.children;
  assert.equal(nativeContainer.props.pointerEvents, "auto");
  assert.equal(nativeContainer.props.accessibilityElementsHidden, false);
  assert.equal(nativeContainer.props.importantForAccessibility, "auto");
  const nativeRecovery = nativeContainer.props.children[2].props.children.props.children.props.children;
  assert.equal(nativeContainer.props.children[2].props.accessibilityViewIsModal, true);
  assert.equal(nativeContainer.props.children[1].props.accessibilityElementsHidden, true);
  assert.equal(nativeContainer.props.children[1].props.pointerEvents, "none");
  function alerts(node) {
    if (!node || typeof node !== "object") return 0;
    if (Array.isArray(node)) return node.reduce((sum, child) => sum + alerts(child), 0);
    return (node.props?.accessibilityRole === "alert" ? 1 : 0) + alerts(node.props?.children);
  }
  assert.equal(alerts(waitingTree), 1, "only one recovery alert is mounted");
  nativeRecovery.props.children[1].props.onPress();
  assert.equal(calls.at(-1), "cancel-close");
  const cancelledCount = calls.length; cancelled.props.onDismiss();
  assert.equal(calls.length, cancelledCount);
  pending = undefined;
  const abandoned = Sheet({ title: "Abandoned", onClose: () => assert.fail("closed after unmount"), children: dismiss => ({ dismiss }) });
  abandoned.props.children.props.children[1].props.children[1].props.children[1].dismiss(() => assert.fail("handoff after unmount"));
  cleanup(); pending(); abandoned.props.onDismiss();
});
