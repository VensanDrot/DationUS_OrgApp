import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { create } from "zustand";
function load() {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(
        new URL("../src/lib/unsavedChanges.ts", import.meta.url),
        "utf8",
      ),
      { compilerOptions: { module: ts.ModuleKind.CommonJS } },
    ).outputText,
    { exports, require: () => ({ create }) },
  );
  return exports;
}
test("scope switching waits for discard, cancellation retains edits, and further edits require a new confirmation", () => {
  const guard = load();
  let actions = 0;
  guard.registerDraft("form", true, false);
  guard.requestLeave(() => actions++);
  assert.equal(actions, 0);
  guard.cancelLeave();
  assert.equal(actions, 0);
  guard.requestLeave(() => actions++);
  guard.confirmLeave();
  assert.equal(actions, 1);
  guard.registerDraft("form", true, false);
  guard.requestLeave(() => actions++);
  assert.equal(actions, 1);
  guard.confirmLeave();
  assert.equal(actions, 2);
});
test("pending save cannot be discarded and repeated navigation taps do not replace the first destination", () => {
  const guard = load();
  let destination = "";
  guard.registerDraft("form", true, true);
  guard.requestLeave(() => (destination = "first"));
  guard.confirmLeave();
  assert.equal(destination, "");
  guard.cancelLeave();
  guard.registerDraft("form", true, false);
  guard.requestLeave(() => (destination = "first"));
  guard.requestLeave(() => (destination = "second"));
  guard.confirmLeave();
  assert.equal(destination, "first");
  guard.removeDraft("form");
  guard.requestLeave(() => (destination = "third"));
  assert.equal(destination, "third");
});
function dialogFixture(platform = "web") {
  const alerts = [];
  const shown = { current: null };
  const guard = load(),
    exports = {};
  const jsx = (type, props) => ({ type, props });
  const deps = {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: { useEffect: (fn) => fn(), useState: () => [0, () => {}], useRef: () => shown },
    "react-native": { Platform: { OS: platform }, Alert: { alert: (...args) => alerts.push(args) } },
    "./Sheet": { Sheet: "Sheet" },
    "./ui": { Button: "Button", Muted: "Muted" },
    "../lib/unsavedChanges": {
      ...guard,
      useUnsavedStore: Object.assign((selector) => selector(guard.useUnsavedStore.getState()), { getState: guard.useUnsavedStore.getState }),
    },
    "../lib/i18n": { useT: () => (s) => s },
  };
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync("src/components/UnsavedChangesDialog.tsx", "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
        },
      },
    ).outputText,
    { exports, require: (k) => deps[k] },
  );
  const all = (n) =>
    !n || typeof n !== "object"
      ? []
      : Array.isArray(n)
        ? n.flatMap(all)
        : [n, ...all(n.props?.children)];
  const render = () => {
    const sheet = exports.UnsavedChangesDialog();
    return {
      sheet,
      nodes: sheet ? all(sheet.props.children((after) => after?.())) : [],
    };
  };
  return { guard, render, alerts };
}
test("a completed save changes the waiting dialog to a usable leave action", () => {
  const f = dialogFixture();
  let left = 0;
  f.guard.registerDraft("form", true, true);
  f.guard.requestLeave(() => left++);
  assert.equal(f.render().sheet.props.title, "Please wait");
  f.guard.registerDraft("form", false, false);
  const ui = f.render();
  assert.equal(ui.sheet.props.title, "Ready to leave");
  ui.nodes.find((n) => n.props?.label === "Leave page").props.onPress();
  assert.equal(left, 1);
});
test("failed save keeps discard confirmation, and a newly started save removes discard", () => {
  const f = dialogFixture();
  let left = 0;
  f.guard.registerDraft("form", true, true);
  f.guard.requestLeave(() => left++);
  f.guard.registerDraft("form", true, false);
  assert.equal(f.render().sheet.props.title, "Discard changes?");
  const discard = f
    .render()
    .nodes.find((n) => n.props?.label === "Discard changes");
  f.guard.registerDraft("form", true, true);
  assert.equal(f.render().sheet.props.title, "Please wait");
  assert.equal(
    f.render().nodes.some((n) => n.props?.label === "Discard changes"),
    false,
  );
  discard.props.onPress();
  assert.equal(left, 0);
});

test("discarding a nested customer sheet does not approve discarding the booking draft", () => {
  const guard = load();
  let closed = 0,
    left = 0;
  guard.registerDraft("booking", true, false);
  guard.registerDraft("customer", true, false);
  guard.requestLeave(() => {
    closed++;
    guard.removeDraft("customer");
  }, ["customer"]);
  guard.confirmLeave();
  assert.equal(closed, 1);
  assert.equal(
    guard.useUnsavedStore.getState().entries.booking.approved,
    undefined,
  );
  guard.requestLeave(() => left++);
  assert.equal(left, 0);
  guard.cancelLeave();
  assert.equal(left, 0);
  guard.requestLeave(() => left++);
  guard.confirmLeave();
  assert.equal(left, 1);
});
test("scoped discard dialog only describes the selected draft while still blocking any active save", () => {
  const f = dialogFixture();
  let closed = 0;
  f.guard.registerDraft("booking", true, true);
  f.guard.registerDraft("customer", false, false);
  f.guard.requestLeave(() => closed++, ["customer"]);
  assert.equal(f.render().sheet.props.title, "Please wait");
  f.guard.confirmLeave();
  assert.equal(closed, 0);
  f.guard.registerDraft("booking", true, false);
  assert.equal(f.render().sheet.props.title, "Ready to leave");
  f.guard.confirmLeave();
  assert.equal(closed, 1);
  assert.equal(
    f.guard.useUnsavedStore.getState().entries.booking.approved,
    undefined,
  );
});

test("iOS discard confirmation uses a native alert above sheets and keeps busy protection", () => {
  const f = dialogFixture("ios");
  let left = 0;
  f.guard.registerDraft("form", true, false);
  f.guard.requestLeave(() => left++);
  assert.equal(f.render().sheet, null);
  assert.equal(f.alerts[0][0], "Discard changes?");
  f.render();
  assert.equal(f.alerts.length, 1);
  f.guard.registerDraft("form", true, true);
  f.alerts[0][2][1].onPress();
  assert.equal(left, 0);
  f.alerts[0][2][0].onPress();
  assert.equal(f.guard.useUnsavedStore.getState().pending, null);
  f.render();
  f.guard.registerDraft("form", true, false);
  f.guard.requestLeave(() => left++);
  f.render();
  f.alerts[1][2][1].onPress();
  assert.equal(left, 1);
});

 test("iOS busy feedback can be closed and leave retried after save settles", () => {
  for (const dirty of [false, true]) {
   const f = dialogFixture("ios"); let left = 0;
   f.guard.registerDraft("form", true, true);
   f.guard.requestLeave(() => left++);
   f.render(); assert.equal(f.alerts.length, 1);
   assert.equal(f.alerts[0][0], "Please wait");
   assert.equal(f.alerts[0][2].length, 1);
   f.alerts[0][2][0].onPress(); f.render();
   assert.equal(f.guard.useUnsavedStore.getState().pending, null);
   f.guard.registerDraft("form", dirty, false);
   f.guard.requestLeave(() => left++);
   f.render();
   if (dirty) { assert.equal(f.alerts[1][0], "Discard changes?"); f.alerts[1][2][1].onPress(); }
   assert.equal(left, 1);
  }
 });

test("iOS rechecks changed drafts before confirming a stale ready-to-leave alert", () => {
 const f = dialogFixture("ios"); let left = 0;
 f.guard.registerDraft("form", true, true); f.guard.requestLeave(() => left++);
 f.guard.registerDraft("form", false, false); f.render();
 assert.equal(f.alerts[0][0], "Ready to leave");
 f.guard.registerDraft("form", true, false); f.alerts[0][2][1].onPress();
 assert.equal(left, 0); f.render();
 assert.equal(f.alerts[1][0], "Discard changes?");
 f.alerts[1][2][1].onPress(); assert.equal(left, 1);
});
