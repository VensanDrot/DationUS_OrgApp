import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(path, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      require: (key) => {
        if (!(key in deps)) throw Error(key);
        return deps[key];
      },
      setInterval,
      clearInterval,
    },
  );
  return exports;
}
const math = load("src/lib/galleryReorder.ts");
const keys = ["a", "b", "c"];
const frames = {
  a: { y: 0, height: 100 },
  b: { y: 112, height: 140 },
  c: { y: 264, height: 100 },
};
test("drag uses measured row centers, including unequal heights, and clamps to gallery bounds", () => {
  assert.equal(
    JSON.stringify(math.galleryDragLayout(keys, frames, "a", 20).keys),
    '["a","b","c"]',
  );
  assert.equal(
    JSON.stringify(math.galleryDragLayout(keys, frames, "a", 160).keys),
    '["b","a","c"]',
  );
  const end = math.galleryDragLayout(keys, frames, "a", 900);
  assert.equal(JSON.stringify(end.keys), '["b","c","a"]');
  assert.equal(end.offsets.a, 264);
  assert.equal(end.offsets.b, -112);
  assert.equal(end.offsets.c, -112);
  assert.equal(
    JSON.stringify(math.galleryDragLayout(keys, frames, "c", -900).keys),
    '["c","a","b"]',
  );
  assert.equal(math.galleryDragLayout(keys, {}, "a", 10), null);
  assert.equal(math.galleryDragLayout(keys, frames, "a", NaN), null);
});
test("reorder cannot accidentally add, duplicate, or delete photos and copies both arrays", () => {
  for (const next of [["a"], ["a", "b", "b"], ["a", "b", "unknown"]])
    assert.throws(() => math.galleryReorder(keys, next));
  assert.equal(math.galleryReorder(keys, keys), null);
  const next = ["c", "a", "b"],
    body = math.galleryReorder(keys, next);
  next.pop();
  assert.equal(body.keys.length, 3);
  assert.notEqual(body.expected, keys);
});
// Run the real component's responder callbacks, not a fake reorder function.
function fixture(reduced = true, accessibleMoves = false) {
  let cursor = 0,
    effects = [],
    cleanups = [],
    hooks = [],
    locked = false,
    dragging = false;
  const writes = [];
  const react = {
    useRef: (init) => {
      const i = cursor++;
      return (hooks[i] ??= { current: init });
    },
    useState: (init) => {
      const i = cursor++;
      if (!(i in hooks)) hooks[i] = typeof init === "function" ? init() : init;
      return [
        hooks[i],
        (value) => {
          hooks[i] = typeof value === "function" ? value(hooks[i]) : value;
        },
      ];
    },
    useContext: () => ({
      lock: (value) => {
        locked = value;
      },
      edgeScroll: () => 0,
    }),
    useLayoutEffect: (fn) => effects.push(fn),
    useEffect: (fn) => effects.push(fn),
  };
  const jsx = (type, props) => ({ type, props });
  const { ReorderablePhotos } = load("src/components/ReorderablePhotos.tsx", {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      View: "View",
      Animated: {
        Value: class {
          constructor(value) { this.value = value; }
          setValue(value) { this.value = value; }
          stopAnimation() {}
        },
        timing: (y, { toValue }) => ({
          start: (done) => { y.value = toValue; done?.({ finished: true }); },
          stop() {},
        }),
        View: "AnimatedView",
      },
      Platform: { OS: "ios" },
      PanResponder: {},
    },
    "lucide-react-native": { GripVertical: "Grip" },
    "../design/theme": { useTheme: () => ({ colors: {} }) },
    "../design/motion": { motion: { tab: 160 }, useReducedMotion: () => reduced },
    "../lib/galleryReorder": math,
    "./ScreenDragContext": { ScreenDragContext: {} },
    "../lib/i18n": { useT: () => (s) => s },
  });
  const props = {
    accessibleMoves,
    keys: [...keys],
    disabled: false,
    onDragging: (value) => {
      dragging = value;
    },
    onReorder: async (next, expected) => {
      writes.push({ next, expected });
    },
    children: (_key, _index, grip) => grip,
  };
  let tree;
  function render() {
    cursor = 0;
    effects = [];
    tree = ReorderablePhotos(props);
    for (const fn of effects) {
      const cleanup = fn();
      if (cleanup) cleanups.push(cleanup);
    }
    return tree;
  }
  render();
  const rows = tree.props.children;
  rows.forEach((r, i) => r.props.onLayout(frames[keys[i]]));
  const grip = (i) => rows[i].props.children.props;
  let rowHooks = [];
  const renderRow = (props) => {
    const parentHooks = hooks;
    hooks = rowHooks;
    cursor = 0;
    effects = [];
    rows[0].type(props);
    // React retries render-phase state adjustments before committing.
    cursor = 0;
    effects = [];
    const result = rows[0].type(props);
    for (const fn of effects) fn();
    rowHooks = hooks;
    hooks = parentHooks;
    return result.props.children.props.style.transform[0].translateY.value;
  };
  return {
    renderRow,
    props,
    render,
    grip,
    writes,
    get locked() {
      return locked;
    },
    get dragging() {
      return dragging;
    },
    cleanup: () => cleanups.forEach((f) => f()),
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
test("grip drag saves only on release and duplicate release is ignored", async () => {
  const f = fixture();
  try {
    f.grip(0).start(200);
    assert.equal(f.locked, true);
    assert.equal(f.dragging, true);
    f.grip(0).move(300, 500, 1);
    assert.equal(f.writes.length, 0);
    f.grip(0).finish();
    f.grip(0).finish();
    await settle();
    assert.equal(f.writes.length, 1);
    assert.equal(
      JSON.stringify(f.writes[0]),
      '{"next":["b","c","a"],"expected":["a","b","c"]}',
    );
    assert.equal(f.locked, false);
  } finally {
    f.cleanup();
  }
});
test("cancel, tap, second finger and changed permissions never save a dragged order", async () => {
  for (const scenario of ["cancel", "tap", "multitouch", "denied", "data"]) {
    const f = fixture();
    try {
      f.grip(0).start(200);
      if (scenario !== "tap") f.grip(0).move(300, 500, 1);
      if (scenario === "cancel") f.grip(0).cancel();
      if (scenario === "multitouch") f.grip(0).move(300, 500, 2);
      if (scenario === "denied") {
        f.props.disabled = true;
        f.render();
      }
      if (scenario === "data") {
        f.props.keys = ["a", "b", "new"];
        f.render();
      }
      f.grip(0).finish();
      await settle();
      assert.equal(f.writes.length, 0, scenario);
      assert.equal(f.locked, false, scenario);
    } finally {
      f.cleanup();
    }
  }
});

test("drop slots use the final order, not the finger's last displacement", () => {
  const dropped = math.gallerySlotOffsets(keys, frames, ["b", "a", "c"]);
  assert.equal(dropped.a, 152);
  assert.equal(dropped.b, -112);
  assert.equal(dropped.c, 0);
});

for (const first of ["save", "animation"]) {
  test(`drag retains original layout until both save and animation finish (${first} first)`, async () => {
    const f = fixture(false);
    let saved;
    f.props.onReorder = () => new Promise((resolve) => { saved = resolve; });
    try {
      f.grip(0).start(200);
      f.grip(0).move(190, 390, 1);
      f.grip(0).finish();
      await settle();
      let rows = f.render().props.children;
      assert.equal(rows[0].props.offset, 152);
      assert.equal(rows[0].props.active, false);
      assert.equal(f.dragging, true);
      const animationDone = rows[0].props.onSettled;
      if (first === "animation") { animationDone(); await settle(); }
      f.props.keys = ["b", "a", "c"];
      rows = f.render().props.children;
      assert.equal(rows[0].props.revision, "a\0b\0c");
      assert.equal(rows[0].props.offset, 152);
      saved();
      await settle();
      if (first === "save") {
        rows = f.render().props.children;
        assert.equal(rows[0].props.revision, "a\0b\0c");
        animationDone();
        await settle();
      }
      rows = f.render().props.children;
      assert.equal(rows[0].props.revision, "b\0a\0c");
      assert.ok(rows.every((row) => row.props.offset === 0));
      assert.equal(f.dragging, false);
    } finally { f.cleanup(); }
  });
}

test("refused save animates back before unlocking actions", async () => {
  const f = fixture(false);
  f.props.onReorder = async () => { throw Error("refused"); };
  try {
    f.grip(0).start(200);
    f.grip(0).move(190, 390, 1);
    f.grip(0).finish();
    let rows = f.render().props.children;
    rows[0].props.onSettled();
    await settle();
    rows = f.render().props.children;
    assert.ok(rows.every((row) => row.props.offset === 0));
    assert.equal(f.dragging, true);
    rows[0].props.onSettled();
    await settle();
    assert.equal(f.dragging, false);
  } finally { f.cleanup(); }
});

test("unmount before the queued save releases the wait without writing", async () => {
  const f = fixture(false);
  f.grip(0).start(200);
  f.grip(0).move(190, 390, 1);
  f.grip(0).finish();
  f.cleanup();
  await settle();
  assert.equal(f.writes.length, 0);
  assert.equal(f.dragging, false);
});

test("row rebases its animated position before committing a new physical order", () => {
  const f = fixture(false);
  try {
    const props = { revision: "a,b,c", offset: 152, active: true, reduced: false };
    assert.equal(f.renderRow(props), 152);
    assert.equal(f.renderRow({ ...props, revision: "b,a,c", offset: 0, active: false }), 0);
  } finally { f.cleanup(); }
});

test("removing a row during a pending drop cannot strand the animation wait", async () => {
  const f = fixture(false);
  let saved;
  f.props.onReorder = () => new Promise((resolve) => { saved = resolve; });
  try {
    f.grip(0).start(200);
    f.grip(0).move(190, 390, 1);
    f.grip(0).finish();
    await settle();
    f.props.keys = ["b", "c"];
    f.render();
    saved();
    await settle();
    assert.equal(f.dragging, false);
    assert.ok(f.render().props.children.every((row) => row.props.offset === 0));
  } finally { f.cleanup(); }
});

for (const scenario of ["cancel", "disabled", "readOnly", "changed-order"]) {
  test(`queued drop rechecks ${scenario} before writing`, async () => {
    const f = fixture();
    try {
      f.grip(0).start(200);
      f.grip(0).move(190, 390, 1);
      f.grip(0).finish();
      if (scenario === "cancel") f.grip(0).cancel();
      if (scenario === "disabled") f.props.disabled = true;
      if (scenario === "readOnly") f.props.readOnly = true;
      if (scenario === "changed-order") f.props.keys = ["c", "b", "a"];
      f.render();
      await settle();
      assert.equal(f.writes.length, 0);
      assert.equal(f.dragging, false);
    } finally { f.cleanup(); }
  });
}

test("accessibility reorder uses the same drop animation and blocks repeated moves", async () => {
  const f = fixture(false, true);
  let saved;
  f.props.onReorder = (next, expected) => {
    f.writes.push({ next, expected });
    return new Promise((resolve) => { saved = resolve; });
  };
  try {
    f.grip(0).moveAccessible(1);
    f.grip(0).moveAccessible(1);
    await settle();
    assert.equal(f.writes.length, 1);
    assert.equal(f.dragging, true);
    let rows = f.render().props.children;
    assert.equal(rows[0].props.offset, 152);
    assert.equal(rows[0].props.active, false);
    assert.equal(typeof rows[0].props.onSettled, "function");
    f.props.keys = ["b", "a", "c"];
    f.render();
    saved();
    rows[0].props.onSettled();
    await settle();
    assert.equal(f.dragging, false);
  } finally { f.cleanup(); }
});

test("stale accessibility handler cannot reorder after read-only access arrives", async () => {
  const f = fixture(true, true);
  try {
    f.props.readOnly = true;
    f.render();
    f.grip(0).moveAccessible(1);
    await settle();
    assert.equal(f.writes.length, 0);
  } finally { f.cleanup(); }
});
