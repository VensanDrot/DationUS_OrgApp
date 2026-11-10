import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const backExports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(new URL("../src/navigation/back.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports: backExports },
);
const jsx = (type, props) => ({ type, props });
const user = {
  first_name: "Demo",
  last_name: "Staff",
  email: "demo@example.com",
  avatar_url: "https://example.com/avatar.png",
};
function harness(path, options = {}) {
  const state = [];
  let cursor = 0,
    pending,
    signOutCalls = 0;
  const routes = [];
  const deps = {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: {
      useState: (init) => {
        const i = cursor++;
        if (!(i in state))
          state[i] = typeof init === "function" ? init() : init;
        return [
          state[i],
          (v) => {
            state[i] = typeof v === "function" ? v(state[i]) : v;
          },
        ];
      },
      useRef: (init) => {
        const i = cursor++;
        return state[i] ?? (state[i] = { current: init });
      },
    },
    "react-native": new Proxy(
      {
        useWindowDimensions: () => ({ width: 390, height: 844, fontScale: 1 }),
        Animated: { View: "Animated.View" },
      },
      { get: (o, k) => o[k] ?? k },
    ),
    "react-native-safe-area-context": {
      useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
    },
    "expo-router": {
      usePathname: () => options.path ?? "/dashboard",
      router: {
        replace: (r) => routes.push(r),
        canGoBack: () => !!options.history,
        back: () => routes.push("BACK"),
      },
    },
    "react-native-svg": { SvgXml: "SvgXml" },
    "lucide-react-native": new Proxy({}, { get: (_, k) => k }),
    "../design/theme": {
      useTheme: () => ({ colors: {}, dark: true }),
      fonts: {},
    },
    "../design/logo": { logoXml: "" },
    "./ui": { Label: "Label" },
    "./NotificationPreview": { NotificationPreview: "NotificationPreview" },
    "../hooks/useNotificationPreview": {
      useNotificationPreview: () => ({
        data: { unread_count: options.unread ?? 2 },
        refetch: async () => {},
      }),
    },
    "../hooks/useAttentionItems": {
      useAttentionItems: () => ({
        enabled: options.attentionEnabled ?? true,
        data: { total: options.attention ?? 4 },
        refetch: async () => {},
      }),
    },
    "./UserAvatar": { UserAvatar: "UserAvatar" },
    "./WorkspaceSelector": { WorkspaceSelector: "WorkspaceSelector" },
    "../lib/i18n": { useT: () => (s) => options.translations?.[s] ?? s },
    "../lib/session": {
      useSession: (fn) => fn({ user }),
      signOut: async () => {
        signOutCalls++;
        if (options.fail) throw new Error("Logout unavailable");
      },
      errorText: (e) => e.message,
    },
    "../lib/organizations": {
      useOrganization: (fn) =>
        fn ? fn({ organization: options.org ?? null }) : { mode: options.mode ?? "management" },
      permits: (_org, _permissions, organizationWide) => !!options.canManage && organizationWide,
    },
    "../lib/preferences": { usePreferences: () => ({ locale: "en" }) },
    "../navigation/back": backExports,
    "../navigation/workspace": {
      workspaceGroups: [],
      visibleWorkspaceGroups: () => [],
    },
    "../lib/unsavedChanges": {
      requestLeave: (fn) => {
        if (options.dirty) pending = fn;
        else fn();
      },
    },
    "../design/motion": {
      motion: { popoverOffset: -6 },
      useOverlayMotion: () => ({
        prepare() {},
        enter() {},
        exit: (fn) => fn(),
        progress: { interpolate: () => 0 },
      }),
    },
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + path, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    { exports, require: (key) => deps[key] },
  );
  return {
    render: (props) => {
      cursor = 0;
      return Object.values(exports)[0](props);
    },
    confirm: () => pending?.(),
    routes,
    get calls() {
      return signOutCalls;
    },
  };
}
function nodes(node) {
  return !node || typeof node !== "object"
    ? []
    : [node, ...[node.props?.children].flat(Infinity).flatMap(nodes)];
}
function button(tree, label) {
  return nodes(tree).find(
    (n) =>
      n.type === "Pressable" &&
      (n.props.accessibilityLabel === label ||
        nodes(n).some((c) => c.type === "Label" && c.props.children === label)),
  );
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
test("avatar falls back after an image error and retries when the photo URL changes", () => {
  const h = harness("src/components/UserAvatar.tsx");
  let tree = h.render({ user, size: 32 });
  const image = nodes(tree).find((n) => n.type === "Image");
  assert.equal(image.props.source.uri, user.avatar_url);
  image.props.onError();
  tree = h.render({ user, size: 32 });
  assert.equal(
    nodes(tree).some((n) => n.type === "Image"),
    false,
  );
  assert.ok(nodes(tree).some((n) => n.props.children === "DS"));
  tree = h.render({
    user: { ...user, avatar_url: "https://example.com/new.png" },
    size: 32,
  });
  assert.equal(
    nodes(tree).find((n) => n.type === "Image").props.source.uri,
    "https://example.com/new.png",
  );
});
test("failed sign-out reopens the account menu with a visible error and no redirect", async () => {
  const h = harness("src/components/WorkspaceHeader.tsx", { fail: true });
  let tree = h.render({ title: "Dashboard" });
  button(tree, "Account settings").props.onPress();
  tree = h.render({ title: "Dashboard" });
  button(tree, "Sign out").props.onPress();
  await settle();
  tree = h.render({ title: "Dashboard" });
  assert.equal(h.calls, 1);
  assert.equal(nodes(tree).find((n) => n.type === "Modal").props.visible, true);
  assert.ok(
    nodes(tree).some(
      (n) =>
        n.props.accessibilityRole === "alert" &&
        n.props.children === "Logout unavailable",
    ),
  );
  assert.deepEqual(h.routes, []);
});
test("sign-out still waits for unsaved-change approval, then redirects on success", async () => {
  const h = harness("src/components/WorkspaceHeader.tsx", { dirty: true });
  let tree = h.render({ title: "Dashboard" });
  button(tree, "Account settings").props.onPress();
  tree = h.render({ title: "Dashboard" });
  button(tree, "Sign out").props.onPress();
  await settle();
  assert.equal(h.calls, 0);
  h.confirm();
  await settle();
  assert.equal(h.calls, 1);
  assert.deepEqual(h.routes, ["/login"]);
});

test("header taps do not replace a modal while it is open or dismissing", () => {
  const h = harness("src/components/WorkspaceHeader.tsx");
  let tree = h.render({ title: "Dashboard" });
  button(tree, "Account settings").props.onPress();
  tree = h.render({ title: "Dashboard" });
  button(tree, "Language").props.onPress();
  tree = h.render({ title: "Dashboard" });
  assert.ok(button(tree, "Sign out"));
  assert.equal(button(tree, "English"), undefined);
});

test("shared header never adds a back row, including after pushing sidebar routes", () => {
  const paths = [
    "/action-inbox",
    "/dashboard",
    "/bookings",
    "/classes",
    "/branches",
    "/services",
    "/customers",
    "/team",
    "/team/roles",
    "/transactions",
    "/worker-earnings",
    "/recovery-report",
    "/waitlist",
    "/day-closures",
    "/booking-recovery",
    "/categories",
    "/intake-forms",
    "/customer-follow-up",
    "/notifications",
    "/profile",
    "/organization-settings",
    "/docs",
    "/my-day",
    "/my-calendar",
    "/booking/payments/a",
    "/record/services/a",
  ];
  for (const path of paths)
    for (const history of [false, true]) {
      const h = harness("src/components/WorkspaceHeader.tsx", {
        path,
        history,
      });
      const tree = h.render({ title: "Page", back: history });
      for (const label of [
        "Back",
        "Workspace",
        "Booking details",
        "Service details",
      ])
        assert.equal(button(tree, label), undefined, `${path}: ${label}`);
    }
});
test("secondary screens always have a direct-entry parent and worker routes stay in worker mode", () => {
  const parent = backExports.workspaceBackTarget;
  for (const [path, expected] of [
    ["/class/a", "/classes"],
    ["/photos/services/a", "/record/services/a"],
    ["/photos/branches/a", "/record/branches/a"],
    ["/photos/workers/a", "/team/worker/a"],
    ["/photos/categories/a", "/categories"],
    ["/team/invite", "/team"],
    ["/customer/edit/a", "/record/customers/a"],
    ["/branch/new", "/branches"],
    ["/intake-forms/a", "/intake-forms"],
    ["/waitlist/new", "/waitlist"],
    ["/customer-follow-up/settings", "/customer-follow-up"],
    ["/worker-payment/a", "/my-day"],
    ["/notifications", "/home"],
  ])
    assert.equal(parent(path).href, expected);
  assert.equal(parent("/profile", true).href, "/my-day");
  assert.equal(parent("/appearance", false, false).href, "/login");
  assert.equal(parent("/dashboard"), null);
});

test("bell opens a preview without routing and preview navigation respects dirty drafts", () => {
  const h = harness("src/components/WorkspaceHeader.tsx", { dirty: true });
  let tree = h.render({ title: "Dashboard" });
  button(tree, "Notifications").props.onPress();
  tree = h.render({ title: "Dashboard" });
  assert.equal(h.routes.length, 0);
  assert.equal(
    button(tree, "Notifications").props.accessibilityState.expanded,
    true,
  );
  assert.ok(
    nodes(tree).some((n) => n.type === "Label" && n.props.children === 6),
  );
  const preview = nodes(tree).find((n) => n.type === "NotificationPreview");
  assert.ok(preview);
  let navigated = false;
  preview.props.onNavigate(() => {
    navigated = true;
  });
  assert.equal(navigated, false);
  assert.equal(
    nodes(h.render({ title: "Dashboard" })).find((n) => n.type === "Modal")
      .props.visible,
    false,
  );
  h.confirm();
  assert.equal(navigated, true);
});

test("bell counts unread and actionable items, excludes disabled attention and exposes the full accessible count", () => {
  for (const [unread, attention, attentionEnabled, total, badge] of [
    [4, 0, true, 4, 4],
    [0, 4, true, 4, 4],
    [8, 4, true, 12, 12],
    [95, 4, true, 99, 99],
    [99, 4, true, 103, "99+"],
    [2, 4, false, 2, 2],
    [0, 0, true, 0, null],
  ]) {
    const h = harness("src/components/WorkspaceHeader.tsx", {
      unread,
      attention,
      attentionEnabled,
    });
    const bell = button(h.render({ title: "Dashboard" }), "Notifications");
    assert.equal(bell.props.accessibilityValue.text, String(total));
    const labels = nodes(bell).filter((n) => n.type === "Label");
    assert.deepEqual(
      labels.map((n) => n.props.children),
      badge === null ? [] : [badge],
    );
  }
});


test("navigation search finds localized organization settings without a false empty state", () => {
  for (const [label, search] of [["Organization settings", " SETTINGS "], ["Настройки организации", "НАСТРОЙКИ"], ["Configuración de la organización", "configuración"]]) {
    const h = harness("src/components/WorkspaceHeader.tsx", {
      org: { id: "org", company_name: "QA" }, canManage: true,
      translations: { "Organization settings": label },
    });
    let tree = h.render({ title: "Dashboard" });
    button(tree, "Open navigation").props.onPress();
    tree = h.render({ title: "Dashboard" });
    const input = nodes(tree).find(n => n.type === "TextInput");
    input.props.onChangeText(search);
    tree = h.render({ title: "Dashboard" });
    assert.ok(button(tree, label));
    assert.equal(nodes(tree).some(n => n.props.children === "No results found."), false);
    button(tree, label).props.onPress();
    assert.deepEqual(h.routes, ["/organization-settings"]);
  }
});

test("navigation search excludes unauthorized settings and unmatched queries", () => {
  for (const [canManage, search] of [[false, "settings"], [true, "unmatched"]]) {
    const h = harness("src/components/WorkspaceHeader.tsx", {org: {id:"org", company_name:"QA"}, canManage});
    let tree = h.render({title:"Dashboard"});
    button(tree, "Open navigation").props.onPress();
    tree = h.render({title:"Dashboard"});
    nodes(tree).find(n => n.type === "TextInput").props.onChangeText(search);
    tree = h.render({title:"Dashboard"});
    assert.equal(button(tree, "Organization settings"), undefined);
    assert.ok(nodes(tree).some(n => n.props.children === "No results found."));
  }
});


test("branch edit alias has a neutral localized header while branch creation keeps its title", () => {
  for (const [path, title, expected] of [
    ["/branch/edit/branch-a", "Edit branch", "Branch"],
    ["/record/branches/branch-a", "Branch details", "Branch"],
    ["/branch/new", "New branch", "New branch"],
  ]) {
    const h = harness("src/components/WorkspaceHeader.tsx", {path, translations: {Branch: "Sucursal"}});
    const labels = nodes(h.render({title})).filter(n => n.type === "Label").map(n => n.props.children);
    assert.ok(labels.includes(expected === "Branch" ? "Sucursal" : expected));
    assert.equal(labels.includes("Edit branch"), false);
  }
});
