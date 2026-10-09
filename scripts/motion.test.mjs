import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function fixture(reduce = false) {
  const animations = [];
  class Value {
    constructor(n) {
      this.value = n;
    }
    setValue(n) {
      this.value = n;
    }
    stopAnimation() {
      this.pending?.({ finished: false });
      this.pending = null;
    }
    interpolate(config) {
      return config;
    }
  }
  const exports = {};
  const hooks = {
    useCallback: (fn) => fn,
    useRef: (value) => ({ current: value }),
    useState: (init) => [typeof init === "function" ? init() : init, () => {}],
    useEffect: () => {},
    useSyncExternalStore: () => reduce,
  };
  const rn = {
    AccessibilityInfo: {},
    Animated: {
      Value,
      timing: (value, config) => ({
        start: (done) => {
          value.pending = done;
          animations.push({
            value,
            config,
            finish: () => {
              value.value = config.toValue;
              value.pending = null;
              done?.({ finished: true });
            },
          });
        },
      }),
    },
    Easing: { bezier: (...args) => args },
    Platform: { OS: "ios" },
  };
  const code = ts.transpileModule(
    readFileSync(new URL("../src/design/motion.tsx", import.meta.url), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
  vm.runInNewContext(code, {
    exports,
    require: (key) =>
      key === "react" ? hooks : key === "react-native" ? rn : {},
  });
  return { api: exports, animations };
}
test("drawer keeps content mounted until exit finishes and ignores repeated close taps", () => {
  const { api, animations } = fixture();
  const overlay = api.useOverlayMotion("drawer");
  let navigations = 0;
  overlay.prepare();
  overlay.enter();
  assert.equal(
    animations.filter((a) => a.value === overlay.progress)[0].config.duration,
    200,
  );
  overlay.exit(() => navigations++);
  overlay.exit(() => navigations++);
  assert.equal(navigations, 0);
  assert.equal(
    animations.filter((a) => a.value === overlay.progress).length,
    2,
  );
  animations.filter((a) => a.value === overlay.progress)[1].finish();
  assert.equal(navigations, 1);
  overlay.prepare();
  overlay.enter();
  overlay.exit(() => navigations++);
  animations.at(-1).finish();
  assert.equal(navigations, 2);
});
test("reduced motion disables overlay duration and press scaling", () => {
  const { api, animations } = fixture(true);
  const overlay = api.useOverlayMotion("popover");
  overlay.enter();
  assert.equal(animations[0].config.duration, 0);
  const button = api.usePressMotion();
  button.onPressIn();
  assert.equal(animations.length, 2);
  overlay.exit(() => {});
  assert.equal(animations.at(-1).config.duration, 0);
});
test("buttons use the website press duration and disabled buttons do not animate", () => {
  const { api, animations } = fixture();
  api.usePressMotion(true).onPressIn();
  assert.equal(animations.length, 0);
  const button = api.usePressMotion();
  button.onPressIn();
  assert.equal(animations[0].config.duration, 200);
  assert.equal(animations[0].config.toValue, 1);
  button.onPressOut();
  assert.equal(animations[1].config.toValue, 0);
});

test("dialog backdrop uses the website's 150ms fade while its panel takes 200ms", () => {
  const { api, animations } = fixture();
  const overlay = api.useOverlayMotion("dialog");
  overlay.enter();
  assert.equal(
    animations.find((a) => a.value === overlay.backdropProgress).config
      .duration,
    150,
  );
  assert.equal(
    animations.find((a) => a.value === overlay.progress).config.duration,
    200,
  );
});

test("language and notification dropdowns use the website's shorter ease-in exit", () => {
  const { api, animations } = fixture();
  const overlay = api.useOverlayMotion("dropdown");
  overlay.enter();
  assert.equal(animations.at(-1).config.duration, 150);
  overlay.exit(() => {});
  assert.equal(animations.at(-1).config.duration, 120);
  assert.deepEqual([...animations.at(-1).config.easing], [0.4, 0, 1, 1]);
});

test("presence joins a running dialog exit without restarting or repeating its action", () => {
  const { api, animations } = fixture();
  const overlay = api.useOverlayMotion("dialog");
  const calls = [];
  overlay.enter();
  overlay.exit(() => calls.push("action"));
  const count = animations.length;
  overlay.exit(() => calls.push("unmount"), true);
  assert.equal(animations.length, count);
  assert.deepEqual(calls, []);
  animations.at(-1).finish();
  assert.deepEqual(calls, ["action", "unmount"]);
  overlay.exit(() => calls.push("late-presence"), true);
  overlay.exit(() => calls.push("duplicate-action"));
  assert.deepEqual(calls, ["action", "unmount", "late-presence"]);
});

test("reopening cancels observers attached to the previous exit", () => {
  const { api, animations } = fixture();
  const overlay = api.useOverlayMotion("dialog");
  const calls = [];
  overlay.enter();
  overlay.exit(() => calls.push("old-action"));
  overlay.exit(() => calls.push("old-unmount"), true);
  overlay.enter();
  overlay.exit(() => calls.push("new-action"));
  animations.at(-1).finish();
  assert.deepEqual(calls, ["new-action"]);
});
