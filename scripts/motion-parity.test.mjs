import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function harness(path, initialReduced = false) {
  const cells = [],
    timings = [],
    loops = [];
  let cursor = 0,
    effects = [],
    reduced = initialReduced,
    notice = null;
  class Value {
    constructor(n) {
      this.value = n;
    }
    setValue(n) {
      this.value = n;
    }
    stopAnimation() {
      if (this.animation) this.animation.stop();
    }
    interpolate(c) {
      return c;
    }
  }
  const effect = (fn, deps) => {
    const i = cursor++,
      prior = cells[i];
    if (!prior || deps.some((d, j) => d !== prior.deps[j])) {
      effects.push(() => {
        prior?.cleanup?.();
        cells[i] = { deps, cleanup: fn() };
      });
    }
  };
  const react = {
    useState: (init) => {
      const i = cursor++;
      if (!(i in cells)) cells[i] = typeof init === "function" ? init() : init;
      return [
        cells[i],
        (v) => {
          cells[i] = typeof v === "function" ? v(cells[i]) : v;
        },
      ];
    },
    useRef: (init) => {
      const i = cursor++;
      return cells[i] ?? (cells[i] = { current: init });
    },
    useEffect: effect,
    useLayoutEffect: effect,
    useCallback: (fn) => fn,
    useSyncExternalStore: () => reduced,
  };
  const animate = (value, config) => {
    let callback,
      stopped = false;
    const a = {
      config,
      value,
      start: (done) => {
        callback = done;
        value.animation = a;
        timings.push(a);
      },
      stop: () => {
        if (!stopped) {
          stopped = true;
          callback?.({ finished: false });
        }
      },
      finish: () => {
        if (!stopped) {
          value.value = config.toValue;
          callback?.({ finished: true });
        }
      },
    };
    return a;
  };
  const rn = {
    Animated: {
      Value,
      View: "Animated.View",
      timing: animate,
      spring: animate,
      loop: (animation) => {
        const loop = {
          start: () => animation.start(),
          stop: () => {
            loop.stopped = true;
            animation.stop();
          },
        };
        loops.push(loop);
        return loop;
      },
    },
    Platform: { OS: "ios" },
    Easing: { bezier: (...v) => v },
    View: "View",
    Pressable: "Pressable",
    useWindowDimensions: () => ({ fontScale: 1 }),
    AccessibilityInfo: {
      addEventListener: () => ({ remove() {} }),
      isScreenReaderEnabled: async () => true,
      announceForAccessibility() {},
    },
  };
  const motion = { tab: 160, toast: 180 };
  const dependencies = {
    react,
    "react-native": rn,
    "react/jsx-runtime": {
      jsx: (type, props) => ({ type, props }),
      jsxs: (type, props) => ({ type, props }),
    },
    "expo-router": { useFocusEffect: (fn) => effect(fn, []) },
    "../design/motion": { useReducedMotion: () => reduced, motion },
    "../design/theme": { useTheme: () => ({ colors: {} }), fonts: {} },
    "../lib/i18n": { useT: () => (v) => v },
    "./ui": { Label: "Label" },
    "../lib/toast": {
      useToast: () => ({
        notice,
        dismiss: () => {
          notice = null;
        },
      }),
    },
    "../lib/organizations": {
      useOrganization: (fn) =>
        fn({ mode: "management", organization: { id: "org" } }),
    },
    "react-native-safe-area-context": {
      useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
    },
    "lucide-react-native": { CheckCircle2: "CheckCircle2", X: "X" },
  };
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
      require: (k) => {
        if (!(k in dependencies)) throw Error(k);
        return dependencies[k];
      },
      setTimeout: () => 1,
      clearTimeout: () => {},
    },
  );
  return {
    api: exports,
    timings,
    loops,
    render: (fn) => {
      cursor = 0;
      effects = [];
      const tree = fn(exports);
      effects.forEach((f) => f());
      return tree;
    },
    setReduced: (v) => {
      reduced = v;
    },
    setNotice: (v) => {
      notice = v;
    },
    unmount: () => {
      for (const c of cells) c?.cleanup?.();
    },
  };
}
test("tab exits then enters at website timing, leaving the outgoing panel inert", () => {
  const h = harness("src/components/TabPanel.tsx");
  const render = (value, children) =>
    h.render((m) => m.TabPanel({ value, children }));
  render("a", "First");
  h.timings.at(-1).finish();
  let tree = render("b", "Second");
  assert.equal(tree.props.children, "First");
  assert.equal(tree.props.pointerEvents, "none");
  assert.equal(h.timings.at(-1).config.duration, 160);
  assert.deepEqual([...h.timings.at(-1).config.easing], [0, 0, 0.58, 1]);
  h.timings.at(-1).finish();
  tree = render("b", "Second");
  assert.equal(tree.props.children, "Second");
  assert.equal(h.timings.at(-1).config.toValue, 1);
});
test("rapid tab changes render the latest choice, and reduced motion removes the wait", () => {
  const h = harness("src/components/TabPanel.tsx");
  const render = (v) => h.render((m) => m.TabPanel({ value: v, children: v }));
  render("a");
  h.timings.at(-1).finish();
  render("b");
  const interrupted = h.timings.at(-1);
  render("c");
  interrupted.finish();
  h.timings.at(-1).finish();
  assert.equal(render("c").props.children, "c");
  h.setReduced(true);
  const tree = render("d");
  assert.equal(tree.props.children, "d");
  assert.equal(tree.props.pointerEvents, "auto");
});
test("segment highlight starts at the selected position and only springs on later selection", () => {
  const h = harness("src/components/SegmentedControl.tsx");
  const render = (value) =>
    h.render((m) =>
      m.SegmentedControl({
        value,
        label: "View",
        options: [
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ],
        onChange() {},
      }),
    );
  let tree = render("b");
  tree.props.children.props.children[1].forEach((button, index) =>
    button.props.onLayout({ nativeEvent: { layout: { x: index * 100, width: 100 } } }),
  );
  tree = render("b");
  assert.equal(h.timings.length, 0);
  render("a");
  assert.equal(h.timings.at(-1).config.toValue, 0);
  assert.equal(h.timings.at(-1).config.stiffness, 500);
  assert.equal(h.timings.at(-1).config.useNativeDriver, true);
  h.setReduced(true);
  render("b");
  assert.equal(h.timings.length, 1);
});
test("toast remains mounted for its exit and an interrupted exit cannot erase a new toast", () => {
  const h = harness("src/components/ToastHost.tsx");
  const render = () => h.render((m) => m.ToastHost());
  const notice = (id) => ({
    id,
    message: `Saved ${id}`,
    organizationId: "org",
    expiresAt: Date.now() + 5000,
  });
  h.setNotice(notice(1));
  render();
  h.timings.at(-1).finish();
  h.setNotice(null);
  assert.ok(render());
  const exit = h.timings.at(-1);
  assert.equal(exit.config.toValue, 0);
  assert.equal(exit.config.duration, 180);
  h.setNotice(notice(2));
  render();
  render();
  exit.finish();
  assert.ok(render());
  h.setNotice(null);
  render();
  h.timings.at(-1).finish();
  assert.equal(render(), null);
});
test("loading sweep is non-interactive, uses the website period, and stops on unmount", () => {
  const h = harness("src/design/motion.tsx");
  h.render((m) => m.useShimmerMotion());
  assert.equal(h.timings[0].config.duration, 1500);
  assert.equal(h.timings[0].config.isInteraction, false);
  h.unmount();
  assert.equal(h.loops[0].stopped, true);
  const reduced = harness("src/design/motion.tsx", true);
  reduced.render((m) => m.useShimmerMotion());
  assert.equal(reduced.loops.length, 0);
});
test("list entry runs once rather than replaying on ordinary rerenders", () => {
  const h = harness("src/design/motion.tsx");
  const render = () =>
    h.render((m) => m.EnterMotion({ children: "Row", delay: 70 }));
  render();
  assert.equal(h.timings[0].config.duration, 220);
  assert.equal(h.timings[0].config.delay, 70);
  h.timings[0].finish();
  render();
  assert.equal(h.timings.length, 1);
  h.setReduced(true);
  render();
  assert.equal(h.timings.length, 1);
});
