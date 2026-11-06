import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function fixture() {
  const cells = [];
  let cursor = 0,
    dirty = false,
    reduced = false,
    parent = null;
  const jsx = (type, props, key) => ({ type, props, key });
  const hooks = {
    createContext: () => ({ Provider: "PresenceProvider" }),
    useContext: () => parent,
    isValidElement: (v) => !!v && typeof v === "object" && "type" in v,
    useState: (init) => {
      const i = cursor++;
      if (!(i in cells)) cells[i] = typeof init === "function" ? init() : init;
      return [
        cells[i],
        (value) => {
          const next = typeof value === "function" ? value(cells[i]) : value;
          if (next !== cells[i]) {
            cells[i] = next;
            dirty = true;
          }
        },
      ];
    },
    useCallback: (fn) => fn,
    useMemo: (fn) => fn(),
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(
        new URL("../src/components/SheetPresence.tsx", import.meta.url),
        "utf8",
      ),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
        },
      },
    ).outputText,
    {
      exports,
      require: (key) =>
        key === "react"
          ? hooks
          : key === "react/jsx-runtime"
            ? { jsx, jsxs: jsx }
            : { useReducedMotion: () => reduced },
    },
  );
  return {
    element: (label) => jsx("Sheet", { label }),
    setReduced: (v) => {
      reduced = v;
    },
    setParent: (v) => {
      parent = v;
    },
    render(children, disabled = false) {
      let tree;
      let attempts = 0;
      do {
        dirty = false;
        cursor = 0;
        tree = exports.SheetPresence({ children, disabled });
        assert.ok(++attempts < 10, "render must settle");
      } while (dirty);
      return tree;
    },
  };
}
test("Cancel and successful completion retain the actual last dialog until its exit finishes", () => {
  const f = fixture(),
    dialog = f.element("Remove image");
  f.render(null);
  f.render(dialog);
  const exit = f.render(null);
  assert.equal(exit.props.children, dialog);
  assert.equal(exit.props.value.exiting, true);
  exit.props.value.complete();
  assert.equal(f.render(null).props.children, null);
});
test("rapid reopen cannot be removed by the previous exit callback", () => {
  const f = fixture(),
    first = f.element("First"),
    second = f.element("Second");
  f.render(first);
  const stale = f.render(null).props.value.complete;
  assert.equal(f.render(second).props.children, second);
  stale();
  assert.equal(f.render(second).props.children, second);
  const closing = f.render(null);
  stale();
  assert.equal(f.render(null).props.children, second);
  closing.props.value.complete();
  assert.equal(f.render(null).props.children, null);
});
test("nested modal editors inherit their parent's exit and notify it on completion", () => {
  const f = fixture(),
    child = f.element("Nested editor");
  let complete = 0;
  f.render(child);
  f.setParent({ exiting: true, complete: () => complete++ });
  const tree = f.render(child);
  assert.equal(tree.props.value.exiting, true);
  assert.equal(tree.props.children, child);
  tree.props.value.complete();
  assert.equal(complete, 1);
  assert.equal(f.render(child).props.children, null);
});
test("Reduce Motion and native Android pickers do not retain dismissed content", () => {
  const f = fixture(),
    dialog = f.element("Picker");
  f.render(dialog);
  f.setReduced(true);
  assert.equal(f.render(null).props.children, null);
  f.setReduced(false);
  f.render(dialog, true);
  assert.equal(f.render(null, true).props.children, null);
});

test("rapid reopening starts a fresh editor identity without remounting its exit", () => {
  const f = fixture();
  const first = f.render(f.element("First editor"));
  const updated = f.render(f.element("Edited fields"));
  assert.equal(updated.key, first.key, "normal input updates preserve the editor");
  const closing = f.render(null);
  assert.equal(closing.key, first.key, "closing retains state through the fade");
  const reopened = f.render(f.element("Second editor"));
  assert.notEqual(reopened.key, first.key, "new opening cannot reuse old field values or record ID");
  closing.props.value.complete();
  assert.equal(f.render(f.element("Second editor")).key, reopened.key);
});


test("changing Reduce Motion preserves an open editor and cannot resurrect dismissed content", () => {
  const f = fixture(), dialog = f.element("Entered payment details");
  const initial = f.render(dialog);
  f.setReduced(true);
  const reduced = f.render(dialog);
  assert.equal(reduced.type, initial.type);
  assert.equal(reduced.key, initial.key);
  assert.equal(reduced.props.children, dialog);
  f.setReduced(false);
  assert.equal(f.render(dialog).key, initial.key);
  f.setReduced(true);
  assert.equal(f.render(null).props.children, null);
  f.setReduced(false);
  assert.equal(f.render(null).props.children, null);
});
