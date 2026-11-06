import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const jsx = (type, props) => ({ type, props });
const colors = {
  text: "#eee",
  page: "#070b16",
  surface: "#0e1828",
  border: "#334155",
  "surface-soft": "#1e293b",
  "surface-hover": "#283548",
  brand: "#818cf8",
  "text-muted": "#94a3b8",
  "text-subtle": "#64748b",
};
const rn = {
  useWindowDimensions: () => ({ width: 390, height: 844 }),
  View: "View",
  Pressable: "Pressable",
  Text: "Text",
  ScrollView: "ScrollView",
  KeyboardAvoidingView: "KeyboardAvoidingView",
  ActivityIndicator: "ActivityIndicator",
  Animated: { View: "Animated.View" },
  StyleSheet: { create: (s) => s },
  Platform: { OS: "ios" },
};
const theme = {
  useTheme: () => ({ colors }),
  fonts: {
    regular: "Inter_400Regular",
    semibold: "Inter_600SemiBold",
    bold: "Inter_700Bold",
  },
};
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
    { exports, require: (key) => deps[key], setTimeout, clearTimeout },
  );
  return exports;
}
const ui = load("src/components/ui.tsx", {
  react: {
    useRef: (value) => ({ current: value }),
    useState: (value) => [value, () => {}],
    useMemo: (fn) => fn(),
    useEffect: () => {},
  },
  "./ScreenFooter": {ScreenFooterContext:{Provider:"FooterProvider"}},
  "./ScreenDragContext": { ScreenDragContext: { Provider: "Provider" } },
  "react/jsx-runtime": { jsx, jsxs: jsx },
  "react-native": rn,
  "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
  "../design/theme": theme,
  "../design/motion": {
    PageMotion: "PageMotion",
    usePressMotion: () => ({ style: { transform: [] } }),
  },
});
test("native buttons keep state-dependent colors on a plain Pressable, not Animated props", () => {
  for (const secondary of [false, true]) {
    const button = ui.Button({ label: "Action", onPress() {}, secondary });
    assert.equal(button.type, "Animated.View");
    assert.equal(typeof button.props.style, "object");
    const target = button.props.children;
    assert.equal(target.type, "Pressable");
    const styles = target.props.style({ pressed: false });
    assert.equal(
      styles[1].backgroundColor,
      secondary ? colors["surface-soft"] : "#4f46e5",
    );
    assert.ok(styles[0].paddingHorizontal > 0);
  }
});
test("page padding stays on a normal layout view and animation only owns inner content", () => {
  const screen = ui.Screen({ children: "content" });
  const scroll = descendants(screen).find((node) => node.type === "ScrollView");
  const frame = scroll.props.children;
  assert.equal(frame.type, "View");
  assert.equal(frame.props.style[1].padding, 12);
  assert.equal(frame.props.children.type, "PageMotion");
  assert.equal(frame.props.children.props.children, "content");
});

function descendants(node) {
  if (!node || typeof node !== "object") return [];
  const children = [node.props?.children].flat(Infinity);
  return [node, ...children.flatMap(descendants)];
}
test("headerless auth pages protect every safe-area edge on phones and tablets", () => {
  const auth = load("src/components/AuthLayout.tsx", {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: { useState: (value) => [value, () => {}] },
    "react-native": rn,
    "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
    "react-native-svg": { SvgXml: "SvgXml" },
    "lucide-react-native": {},
    "./ui": ui,
    "../design/theme": theme,
    "../design/logo": { logoXml: "<svg/>" },
    "../lib/preferences": { usePreferences: () => ({ locale: "en" }) },
    "../lib/i18n": { useT: () => (text) => text },
  });
  const original = rn.useWindowDimensions;
  try {
    for (const width of [320, 390, 844, 1024, 1366]) {
      rn.useWindowDimensions = () => ({ width, height: 844 });
      const nodes = descendants(auth.AuthLayout({ children: "invitation" }));
      const safe = nodes.find((node) => node.type === "SafeAreaView");
      assert.deepEqual(Array.from(safe.props.edges).sort(), [
        "bottom",
        "left",
        "right",
        "top",
      ]);
      const scroll = descendants(safe).find(
        (node) => node.type === "ScrollView",
      );
      assert.equal(scroll.props.contentInsetAdjustmentBehavior, "never");
      const content = descendants(scroll).find(
        (node) => node.props?.children === "invitation",
      );
      assert.equal(content.props.style.width, "100%");
      assert.ok(content.props.style.maxWidth <= 600);
    }
  } finally {
    rn.useWindowDimensions = original;
  }
});

test("invalid invitations stay in the safe auth layout and cannot retry malformed links", () => {
  const exits = [];
  const invite = load("src/app/invite/[token].tsx", {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: {
      useState: (value) => [value, () => {}],
      useRef: (value) => ({ current: value }),
    },
    "react-native": rn,
    axios: { isAxiosError: () => false },
    "lucide-react-native": { MailX: "MailX" },
    "expo-router": {
      useLocalSearchParams: () => ({ token: "bad" }),
      router: { replace: (url) => exits.push(url) },
    },
    "@tanstack/react-query": {
      useQuery: () => ({ isPending: true }),
      useQueryClient: () => ({}),
    },
    "../../components/AuthLayout": { AuthLayout: "AuthLayout" },
    "../../components/ui": {
      Title: "Title",
      Card: "Card",
      Label: "Label",
      Muted: "Muted",
      Button: "Button",
    },
    "../../components/Field": { Field: "Field" },
    "../../lib/preferences": { usePreferences: (select) => select({ locale: "en" }) },
    "../../design/theme": theme,
    "../../lib/session": {
      useSession: (select) => select({ user: null }),
      errorText: (_error, fallback) => fallback,
    },
    "../../lib/pendingInvite": {
      validInviteToken: () => false,
      rememberInvite: async () => {},
    },
    "../../lib/team/refreshAccess": {},
    "../../lib/i18n": { useT: () => (text) => text },
  });
  const page = invite.default();
  const screen = page.type(page.props);
  assert.equal(screen.type, "AuthLayout");
  assert.equal(screen.props.children.type, "Card");
  const buttons = descendants(screen).filter((node) => node.type === "Button");
  assert.equal(buttons.length, 1);
  assert.equal(buttons[0].props.label, "Back to sign in");
  assert.ok(
    descendants(screen).some(
      (node) => node.props?.accessibilityRole === "alert",
    ),
  );
});

test("gallery drag owns native scrolling until touch-end, then restores it without fling", async () => {
  const screen = ui.Screen({ children: "gallery" });
  const provider = descendants(screen).find((node) => node.type === "Provider");
  const frame = provider.props.children;
  const scroll = frame.props.children;
  const controller = provider.props.value;
  const commands = [];
  scroll.props.ref.current = {
    setNativeProps: (props) => commands.push({ props }),
    scrollTo: (position) => commands.push({ position }),
  };
  frame.props.ref.current = { measureInWindow: (fn) => fn(0, 100, 390, 600) };
  assert.equal(
    controller.edgeScroll(900),
    0,
    "no auto-scroll before viewport measurement",
  );
  frame.props.onLayout({ nativeEvent: { layout: { height: 600 } } });
  scroll.props.onContentSizeChange(390, 1600);
  scroll.props.onScroll({ nativeEvent: { contentOffset: { y: 300 } } });
  controller.lock(true);
  assert.equal(commands[0].props.scrollEnabled, false);
  assert.equal(controller.edgeScroll(NaN), 0);
  assert.equal(
    controller.edgeScroll(400),
    0,
    "middle of viewport does not scroll",
  );
  assert.equal(controller.edgeScroll(690), 8);
  controller.lock(false);
  assert.equal(
    commands.some((c) => c.props?.scrollEnabled === true),
    false,
    "release must not immediately unlock native scroll",
  );
  await new Promise((resolve) => setTimeout(resolve, 130));
  assert.equal(commands.at(-1).props.scrollEnabled, true);
  assert.equal(commands.at(-2).position.y, 308);
});
