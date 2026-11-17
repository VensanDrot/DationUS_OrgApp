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
  assert.equal(scroll.props.automaticallyAdjustKeyboardInsets, false, "KeyboardAvoidingView owns keyboard space; the scroll view must not add it twice");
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

test("sheet card and scroll body can shrink within the keyboard-reduced safe area", () => {
  const progress = { interpolate: () => 1 };
  const { Sheet } = load("src/components/Sheet.tsx", {
    react: { useContext: () => null, useLayoutEffect() {}, useRef: value => ({ current: value }), useState: value => [value, () => {}] },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { ...rn, Modal: "Modal", useWindowDimensions: () => ({ width: 390, height: 844, fontScale: 1 }) },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) },
    "lucide-react-native": { X: "X" },
    "./SheetPresence": { SheetPresenceContext: {} },
    "../design/motion": { useOverlayMotion: () => ({ progress, backdropProgress: progress, enter() {}, exit() {}, isClosing: false }) },
    "../design/theme": theme,
    "./ui": { Label: "Label" },
    "../lib/i18n": { useT: () => value => value },
  });
  const nodes = descendants(Sheet({ title: "Add extras", onClose() {}, children: "Long form" }));
  const avoiding = nodes.find(node => node.type === "KeyboardAvoidingView");
  assert.equal(avoiding.props.behavior, "padding");
  assert.equal(avoiding.props.style.paddingTop, 59);
  const card = nodes.find(node => node.type === "Animated.View" && node.props.accessibilityViewIsModal);
  assert.equal(card.props.style.flexShrink, 1, "the outer card must yield keyboard space to its scroll body");
  assert.equal(card.props.style.minHeight, 0);
  const scroll = descendants(card).find(node => node.type === "ScrollView");
  assert.equal(scroll.props.style.flexShrink, 1);
  assert.equal(scroll.props.style.minHeight, 0);
  assert.equal(scroll.props.keyboardShouldPersistTaps, "handled");
  assert.equal(scroll.props.automaticallyAdjustKeyboardInsets, false);
});

test('class calendar counts only sessions in the displayed branch-local month and colors agenda readiness', () => {
  const calendar = load('src/lib/bookingCalendar.ts', {});
  const row = (id, starts_at, timezone, minimum_met) => ({id, starts_at, ends_at: starts_at, branch:{name:'QA branch',timezone}, service_name_snapshot:id, minimum_met, booked_spots:0,capacity:8});
  const data=[row('waiting','2026-11-03T15:00:00Z','UTC',false),row('ready','2026-11-04T15:00:00Z','UTC',true),row('outside','2026-10-04T15:00:00Z','UTC',true),row('local-october','2026-11-01T01:00:00Z','America/New_York',true)];
  const palette={...colors,warning:'#d97706','warning-subtle':'#fffbeb','brand-subtle':'#eef2ff'};
  const {ClassCalendar}=load('src/components/ClassCalendar.tsx',{
    react:{useState:()=>['2026-11',()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':rn,
    'lucide-react-native':{ChevronLeft:'ChevronLeft',ChevronRight:'ChevronRight'},
    '@tanstack/react-query':{useQuery:()=>({data,isPending:false})},'expo-router':{router:{push(){}}},
    '../lib/session':{useSession:fn=>fn({user:{id:'user'}})},'../lib/organizations':{useOrganization:fn=>fn({organization:{id:'org'}})},
    '../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},'../lib/i18n':{useT:()=>((key,values)=>key.replace('{{count}}',String(values?.count)))},
    '../design/theme':{useTheme:()=>({colors:palette})},'../lib/bookingCalendar':calendar,
    './ui':{Label:'Label',Muted:'Muted',Button:'Button'},'./PageElements':{ErrorState:'ErrorState',EmptyState:'EmptyState'},'./LoadingState':{LoadingState:'LoadingState'},
  });
  const rendered=descendants(ClassCalendar({status:'SCHEDULED'}));
  assert.ok(rendered.some(n=>n.type==='Muted'&&n.props.children==='Classes: 2'));
  const sessions=rendered.filter(n=>n.type==='Pressable'&&n.props.style?.borderRadius===12);
  assert.equal(sessions.length,2);
  assert.equal(sessions[0].props.style.backgroundColor,palette['warning-subtle']);
  assert.equal(sessions[1].props.style.backgroundColor,palette['brand-subtle']);
});

test('changed settings deep links request permission to leave drafts and do not override manual tabs', () => {
  let ref, effect, pending;const changes=[];
  const {useRouteTab}=load('src/hooks/useRouteTab.ts',{
    react:{useRef:value=>ref??(ref={current:value}),useEffect:fn=>{effect=fn;}},
    '../lib/unsavedChanges':{requestLeave:fn=>{pending=fn;}},
  });
  const render=(route,current)=>{useRouteTab(route,['general','social','payments'],current,next=>changes.push(next));effect();};
  render('general','general');assert.equal(pending,undefined);
  render('general','social');assert.equal(pending,undefined,'manual tab stays selected');
  render('payments','social');assert.equal(changes.length,0,'waits for draft decision');
  pending=undefined;render('payments','social');assert.equal(pending,undefined,'cancelled transition is not retriggered');
  render('unknown','social');assert.equal(pending,undefined);
  render('general','social');pending();assert.deepEqual(changes,['general']);
});

test("disabled solid buttons stay legible without translucent label blending",()=>{
 const tree=ui.Button({label:"Create organization",disabled:true,onPress(){}});
 const button=tree.props.children;
 assert.equal(button.props.accessibilityState.disabled,true);
 const style=button.props.style({pressed:false})[1];
 assert.equal(style.opacity,1);assert.equal(style.backgroundColor,colors["surface-soft"]);
 const label=button.props.children.find(child=>child?.props?.children==="Create organization");
 assert.equal(label.props.style.color,colors.text);
 const tokens=JSON.parse(readFileSync("src/design/tokens.json","utf8"));
 const luminance=hex=>{const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
 for(const palette of [tokens.light,tokens.dark]){const a=luminance(palette.text),b=luminance(palette['surface-soft']);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5)}
});
test("email and URL fields disable autocorrect and spell checking by default",()=>{
 const {Field}=load("src/components/Field.tsx",{react:{useState:v=>[v,()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{TextInput:'TextInput',View:'View'},'./ui':{Label:'Label'},'../design/theme':theme});
 for(const keyboardType of ['email-address','url']){const input=descendants(Field({label:'Contact',keyboardType})).find(n=>n.type==='TextInput');assert.equal(input.props.autoCorrect,false);assert.equal(input.props.spellCheck,false)}
});

test('wizard content and its sticky footer allow the first tap while a text field owns the keyboard',()=>{
 let stateIndex=0;const action=jsx('Action',{label:'Continue'});
 const screenUI=load('src/components/ui.tsx',{
  react:{useRef:value=>({current:value}),useState:value=>[stateIndex++===0?action:value,()=>{}],useMemo:fn=>fn(),useEffect(){}},
  './ScreenFooter':{ScreenFooterContext:{Provider:'FooterProvider'}},'./ScreenDragContext':{ScreenDragContext:{Provider:'Provider'}},
  'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':rn,'react-native-safe-area-context':{SafeAreaView:'SafeAreaView'},'../design/theme':theme,
  '../design/motion':{PageMotion:'PageMotion',usePressMotion:()=>({style:{}})},
 });
 const scrolls=descendants(screenUI.Screen({keyboardShouldPersistTaps:'always',children:'Fields'})).filter(n=>n.type==='ScrollView');
 assert.equal(scrolls.length,2);for(const scroll of scrolls)assert.equal(scroll.props.keyboardShouldPersistTaps,'always');
 assert.equal(scrolls.find(s=>s.props.scrollEnabled===false).props.children,action);
});
