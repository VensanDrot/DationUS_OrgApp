import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const jsx = (type, props) => ({ type, props });
function load(path, deps, append = "") {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(path, "utf8") + append, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      URL,
      require: (key) => {
        if (!(key in deps)) throw Error(key);
        return deps[key];
      },
    },
  );
  return exports;
}
const translator = load("src/lib/actionDestination.ts", {});
const organizations = load("src/lib/organizations.ts", {
  zustand: { create: () => () => {} },
});
const resolver = load("src/lib/notificationDestination.ts", {
  "./actionDestination": translator,
  "./organizations": organizations,
});
function nodes(n) {
  return Array.isArray(n)
    ? n.flatMap(nodes)
    : n && typeof n === "object"
      ? [n, ...nodes(n.props?.children)]
      : [];
}
const item = {
  id: "notice",
  type: "MEMBER_JOINED",
  title: "New team member",
  body: "Joined today",
  created_at: "2026-10-06T12:00:00Z",
  read_at: null,
  action_url: "/team",
  organization: { id: "org", name: "Luxe" },
  actor: null,
};
function fixture({
  items = [item],
  failure = false,
  allowed = true,
  queryError = false,
  surface = "preview",
  permissions = ["VIEW_WORKERS"],
  refreshedPermissions = permissions,
  refreshFailure = false,
  workerOnly = false,
} = {}) {
  let cursor = 0,
    pending;
  const state = [],
    posts = [],
    routes = [],
    selected = [],
    invalidated = [];
  const user = { id: "actor" };
  const org = {
    id: "org",
    role: { name: "MANAGER" },
    effective_permissions: permissions,
    branch_scope: null,
  };
  const deps = {
    react: {
      useEffect: () => {},
      useState: (init) => {
        const i = cursor++;
        if (!(i in state)) state[i] = init;
        return [state[i], (v) => (state[i] = v)];
      },
      useRef: (init) => {
        const i = cursor++;
        return state[i] ?? (state[i] = { current: init });
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": Object.fromEntries(
      ["ActivityIndicator", "Image", "Pressable", "ScrollView", "View"].map(
        (k) => [k, k],
      ),
    ),
    "lucide-react-native": Object.fromEntries(
      ["Bell", "Check", "CheckCheck", "X"].map((k) => [k, k]),
    ),
    "expo-router": { router: { push: (r) => routes.push(r) } },
    "@tanstack/react-query": {
      useQueryClient: () => ({
        invalidateQueries: async (v) => invalidated.push(v),
      }),
    },
    "../hooks/useNotificationPreview": {
      useNotificationPreview: () => ({
        data: { items, unread_count: items.length },
        error: queryError,
        refetch: async () => {},
      }),
    },
    "../hooks/useAttentionItems": {
      useAttentionItems: () => ({ enabled: false }),
    },
    "./AttentionNotifications": {
      AttentionNotifications: "AttentionNotifications",
    },
    "./ui": { Label: "Label", Button: "Button" },
    "../design/theme": { useTheme: () => ({ colors: {} }), fonts: {} },
    "../lib/i18n": { useT: () => (s) => s },
    "../lib/preferences": { usePreferences: (fn) => fn({ locale: "en" }) },
    "../lib/session": {
      useSession: Object.assign((fn) => fn({ user }), {
        getState: () => ({ user }),
      }),
      errorText: (e) => e.message,
      api: {
        post: async (url) => {
          posts.push(url);
          if (failure) throw Error("Read failed");
        },
      },
    },
    "../lib/organizations": {
      useOrganization: {
        getState: () => ({
          organizations: allowed ? [org] : [],
          organization: allowed ? org : null,
          workerOrganizations: workerOnly ? [{ id: "org" }] : [],
          selectWorker: (o) => selected.push(`worker:${o.id}`),
          select: (o) => selected.push(o.id),
        }),
      },
    },
    "../lib/actionDestination": translator,
    "../lib/notificationDestination": resolver,
    "../lib/team/refreshAccess": {
      refreshTeamAccess: async () => {
        if (refreshFailure) throw Error("Access refresh failed");
        org.effective_permissions = refreshedPermissions;
      },
    },
    "../lib/unsavedChanges": {
      requestLeave: (fn) => {
        pending = fn;
      },
    },
    "../lib/notificationText": {
      localizedNotification: (n) => n,
      notificationTime: () => "Just now",
    },
  };
  let renderComponent;
  if (surface === "preview") {
    renderComponent = load(
      "src/components/NotificationPreview.tsx",
      deps,
    ).NotificationPreview;
  } else {
    deps["../components/AttentionNotifications"] = {
      AttentionNotifications: "AttentionNotifications",
    };
    deps["../components/NotificationFeed"] = {
      NotificationFeed: "NotificationFeed",
    };
    deps["../components/ui"] = { Screen: "Screen" };
    deps["expo-router"].useLocalSearchParams = () => ({});
    deps["@tanstack/react-query"].useInfiniteQuery = () => ({
      data: { pages: [{ items, unread_count: items.length }] },
      refetch: async () => {},
    });
    renderComponent = load(
      "src/app/notifications.tsx",
      deps,
      "\nexports.TestNotifications=Notifications;",
    ).TestNotifications;
  }
  return {
    posts,
    routes,
    selected,
    invalidated,
    confirm: () => pending?.(),
    changePermissions: (permissions) => {
      org.effective_permissions = permissions;
    },
    render: () => {
      cursor = 0;
      return renderComponent({
        userId: "actor",
        onClose: () => {},
        onNavigate: (fn) => (pending = fn),
      });
    },
  };
}
function button(tree, label) {
  return nodes(tree).find(
    (n) => n.props?.accessibilityLabel === label || n.props?.label === label,
  );
}
test("preview keeps navigation and organization changes behind leave approval", async () => {
  const f = fixture();
  await button(f.render(), item.title).props.onPress();
  assert.deepEqual(f.posts, ["/notifications/notice/read"]);
  assert.deepEqual(f.routes, []);
  assert.deepEqual(f.selected, []);
  assert.deepEqual([...f.invalidated[0].queryKey], ["notifications", "actor"]);
  f.confirm();
  assert.deepEqual(f.routes, ["/team"]);
  assert.deepEqual(f.selected, ["org"]);
});
test("virtual invites and customer link requests are not automatically marked read", async () => {
  for (const n of [
    { ...item, id: "invite-123", type: "INVITE_RECEIVED" },
    { ...item, type: "CUSTOMER_LINK_REQUEST" },
  ]) {
    const f = fixture({ items: [n] });
    await button(f.render(), n.title).props.onPress();
    f.confirm();
    assert.deepEqual(f.posts, []);
    assert.deepEqual(f.routes, ["/team"]);
  }
});
test("inaccessible or unsupported targets stay in preview without changing read status", async () => {
  for (const options of [
    { allowed: false, items: [{ ...item, action_url: "/bookings/booking-1" }] },
    { items: [{ ...item, action_url: "/unsupported" }] },
  ]) {
    const f = fixture(options);
    await button(f.render(), item.title).props.onPress();
    f.confirm();
    assert.deepEqual(f.posts, []);
    assert.deepEqual(f.routes, []);
    assert.ok(
      nodes(f.render()).some((n) => n.props?.accessibilityRole === "alert"),
    );
  }
});
test("read errors remain visible and double taps cannot submit twice", async () => {
  const f = fixture({ failure: true });
  const tap = button(f.render(), item.title).props.onPress;
  await Promise.all([tap(), tap()]);
  assert.equal(f.posts.length, 1);
  f.confirm();
  assert.deepEqual(f.routes, []);
  assert.ok(nodes(f.render()).some((n) => n.props?.children === "Read failed"));
});
test("empty and error previews keep the full inbox link available", () => {
  for (const queryError of [false, true]) {
    const f = fixture({ items: [], queryError });
    const tree = f.render();
    button(tree, "See all notifications").props.onPress();
    assert.deepEqual(f.routes, []);
    f.confirm();
    assert.deepEqual(f.routes, ["/notifications"]);
    if (queryError) assert.ok(button(tree, "Try again"));
    else
      assert.ok(
        nodes(tree).some((n) => n.props?.children === "You're all caught up"),
      );
  }
});
test("unread query is actor scoped and disabled for logged out or legal-blocked sessions", async () => {
  for (const user of [
    null,
    { id: "actor", legal: { acceptance_required: true } },
    { id: "actor" },
  ]) {
    let query, request;
    const { useNotificationPreview: renderNotificationPreview } = load(
      "src/hooks/useNotificationPreview.ts",
      {
        "@tanstack/react-query": {
          useQuery: (q) => {
            query = q;
            return q;
          },
        },
        "../lib/preferences": { usePreferences: (fn) => fn({ locale: "es" }) },
        "../lib/session": {
          useSession: (fn) => fn({ user }),
          api: {
            get: async (url, opts) => {
              request = { url, ...opts };
              return { data: {} };
            },
          },
        },
      },
    );
    renderNotificationPreview();
    assert.equal(query.enabled, !!user && !user.legal?.acceptance_required);
    assert.equal(query.queryKey[1], user?.id);
    if (query.enabled) {
      await query.queryFn({ signal: "signal" });
      assert.equal(request.params.unread_only, true);
      assert.equal(request.params.pageSize, 20);
      assert.equal(request.signal, "signal");
    }
  }
});

for (const surface of ["preview", "page"]) {
  const tap = async (f) =>
    surface === "preview"
      ? button(f.render(), item.title).props.onPress()
      : nodes(f.render())
          .find((n) => n.type === "NotificationFeed")
          .props.onOpen(item);
  test(`${surface}: access refresh routes staff without Team permission to their workspace`, async () => {
    const f = fixture({ surface, refreshedPermissions: [] });
    await tap(f);
    assert.deepEqual(f.routes, []);
    f.confirm();
    assert.deepEqual(f.routes, ["/workspace"]);
    assert.deepEqual(f.selected, ["org"]);
    const removed = fixture({ surface, allowed: false });
    await tap(removed);
    removed.confirm();
    assert.deepEqual(removed.routes, ["/"]);
    assert.deepEqual(removed.selected, []);
  });
  test(`${surface}: worker-only access opens My day and delayed navigation rechecks permissions`, async () => {
    const worker = fixture({ surface, allowed: false, workerOnly: true });
    await tap(worker);
    assert.deepEqual(worker.selected, []);
    worker.confirm();
    assert.deepEqual(worker.routes, ["/my-day"]);
    assert.deepEqual(worker.selected, ["worker:org"]);
    const changed = fixture({ surface });
    await tap(changed);
    changed.changePermissions([]);
    changed.confirm();
    assert.deepEqual(changed.routes, ["/workspace"]);
  });
  test(`${surface}: failed access refresh neither navigates nor marks read`, async () => {
    const f = fixture({ surface, refreshFailure: true });
    await tap(f);
    f.confirm();
    assert.deepEqual(f.posts, []);
    assert.deepEqual(f.routes, []);
  });
  test(`${surface}: real invitation links open before organization membership`, async () => {
    for (const [prefix, type, id, path] of [
      ["invite", "INVITE_RECEIVED", "invite-1", "/invite/[token]"],
      [
        "customer-invite",
        "CUSTOMER_LINK_REQUEST",
        "link-1",
        "/customer-invite/[token]",
      ],
    ]) {
      const notification = {
        ...item,
        type,
        id,
        action_url: `/${prefix}/${"a".repeat(32)}`,
      };
      const f = fixture({ surface, allowed: false, items: [notification] });
      if (surface === "preview")
        await button(f.render(), item.title).props.onPress();
      else
        await nodes(f.render())
          .find((n) => n.type === "NotificationFeed")
          .props.onOpen(notification);
      f.confirm();
      assert.equal(f.routes[0].pathname, path);
      assert.equal(f.routes[0].params.token, "a".repeat(32));
      assert.deepEqual(f.posts, []);
      assert.deepEqual(f.selected, []);
    }
  });
}

 test("booking notices use the worker calendar without management booking access", () => {
  const worker = {id:"org"};
  const notice = {...item, type:"STAFF_BOOKING_UPDATED", action_url:"/bookings/12345678-1234-1234-1234-123456789abc?date=2026-10-10"};
  const result = resolver.notificationDestination(notice, {organization:null,organizations:[],workerOrganizations:[worker]});
  assert.equal(result.worker, worker);
  assert.equal(result.destination.pathname, "/my-calendar");
  assert.equal(result.destination.params.date, "2026-10-10");
  assert.ok(resolver.notificationDestination(notice, {organization:null,organizations:[],workerOrganizations:[]}).error);
  const org = {id:"org", effective_permissions:["VIEW_BOOKINGS"],role:{name:"MANAGER"}};
  const manager = resolver.notificationDestination(notice, {organization:org,organizations:[org],workerOrganizations:[worker]});
  assert.equal(manager.organization, org);
  assert.equal(manager.destination.pathname, "/booking/[id]");
 });

test("enrollment notices recheck billing access and never fall back to worker calendars", () => {
  const notice = {...item, type:"STAFF_BOOKING_UPDATED", action_url:"/classes?enrollment=12345678-1234-1234-1234-123456789abc"};
  for (const permissions of [[], ["VIEW_BOOKINGS"], ["VIEW_BILLING"]]) {
    const org = {id:"org", effective_permissions:permissions, role:{name:"MANAGER"}};
    assert.ok(resolver.notificationDestination(notice, {organization:org,organizations:[org],workerOrganizations:[{id:"org"}]}).error);
  }
  const org = {id:"org", effective_permissions:["VIEW_BOOKINGS","VIEW_BILLING"],role:{name:"MANAGER"}};
  const result = resolver.notificationDestination(notice, {organization:org,organizations:[org],workerOrganizations:[]});
  assert.equal(result.organization, org);
  assert.ok(result.destination);
});
