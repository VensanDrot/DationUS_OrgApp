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
      require: (k) => {
        if (k.endsWith("/SheetPresence")) return { SheetPresence: "SheetPresence", SheetPresenceContext: {} };
        if (!(k in deps)) throw Error(k);
        return deps[k];
      },
    },
  );
  return exports;
}
const orgs = load("src/lib/organizations.ts", {
  zustand: { create: () => () => {} },
});
const reorder = load("src/lib/galleryReorder.ts");
const model = load("src/lib/photos.ts", { "./organizations": orgs });
const org = {
  id: "org",
  role: { name: "MANAGER" },
  branch_scope: null,
  effective_permissions: [
    "VIEW_SERVICES",
    "UPDATE_SERVICE",
    "VIEW_BRANCHES",
    "UPDATE_BRANCH",
    "VIEW_WORKERS",
    "UPDATE_WORKER",
  ],
};
test("photo access requires read and write, organization-wide services, and active worker branch scope", () => {
  for (const kind of Object.keys(model.photoConfig))
    assert.equal(model.canManagePhotos(org, kind, "a"), true);
  assert.equal(
    model.canManagePhotos(
      { ...org, effective_permissions: ["UPDATE_SERVICE"] },
      "services",
      "a",
    ),
    false,
  );
  const scoped = { ...org, branch_scope: ["a"] };
  assert.equal(model.canManagePhotos(scoped, "services", "a"), false);
  assert.equal(model.canManagePhotos(scoped, "categories", "a"), false);
  assert.equal(model.canManagePhotos(scoped, "branches", "b"), false);
  assert.equal(model.canManagePhotos(scoped, "branches", "a"), true);
  assert.equal(
    model.canManagePhotos(scoped, "workers", "w", [
      { branch_id: "a", is_active: false },
    ]),
    false,
  );
  assert.equal(
    model.canManagePhotos(scoped, "workers", "w", [
      { branch_id: "b", is_active: true },
    ]),
    false,
  );
  assert.equal(
    model.canManagePhotos(scoped, "workers", "w", [
      { branch_id: "a", is_active: true },
    ]),
    true,
  );
});
test("gallery mutations send exact original order for conflict detection and never mutate the query cache", () => {
  const g = { keys: ["a", "b", "c"], urls: [], limit: 6 };
  for (const [key, action, result] of [
    ["b", "cover", ["b", "a", "c"]],
    ["a", "later", ["b", "a", "c"]],
    ["c", "earlier", ["a", "c", "b"]],
    ["a", "remove", ["b", "c"]],
  ]) {
    const body = model.galleryChange(g, key, action);
    assert.equal(
      JSON.stringify(body),
      JSON.stringify({ expected: ["a", "b", "c"], keys: result }),
    );
  }
  assert.deepEqual(g.keys, ["a", "b", "c"]);
  assert.equal(model.galleryChange(g, "a", "earlier"), null);
  assert.equal(model.galleryChange(g, "c", "later"), null);
  assert.throws(() => model.galleryChange(g, "missing", "remove"), /Refresh/);
});
const jsx = (type, props) =>
  typeof type === "function" ? type(props) : { type, props };
const nodes = (n) =>
  !n || typeof n !== "object"
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [n, ...nodes(n.props?.children)];
const settle = () => new Promise((r) => setImmediate(r));
function fixture({ fail = false, denied = false, full = false, parentError } = {}) {
  let cursor = 0,
    refreshes = 0,
    access = 0;
  const hooks = [],
    writes = [];
  const query = {
    data: { keys: ["a", "b"], urls: ["/a", "/b"], limit: full ? 2 : 6 },
    isFetching: false,
    isPending: false,
    refetch: async () => {
      refreshes++;
      return {};
    },
  };
  const { PhotoGallery } = load("src/components/PhotoGallery.tsx", {
    axios: { isAxiosError: e => !!e?.isAxiosError },
    "./PageElements": { ErrorState: "ErrorState" },
    react: {
      useLayoutEffect: fn => fn(),
      useState: (init) => {
        const i = cursor++;
        if (!(i in hooks)) hooks[i] = init;
        return [hooks[i], (v) => (hooks[i] = v)];
      },
      useRef: (init) => {
        const i = cursor++;
        hooks[i] ??= { current: init };
        return hooks[i];
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { Image: "Image", View: "View" },
    "lucide-react-native": {
      ArrowUp: "Icon",
      ArrowDown: "Icon",
      Trash2: "Icon",
    },
    "../design/theme": {
      fonts: { semibold: "Inter" },
      useTheme: () => ({ colors: {} }),
    },
    "@tanstack/react-query": { useQuery: () => query },
    "../lib/session": {
      useSession: (fn) => fn({ user: { id: "actor" } }),
      errorText: (_, f) => f,
      api: {
        post: async (url, body) => {
          writes.push({ url, body });
          if (fail) throw Error("conflict");
          query.data = { ...query.data, keys: body.keys };
        },
      },
    },
    "../lib/organizations": {
      useOrganization: (fn) => fn({ organization: org }),
    },
    "../lib/photos": model,
    "../lib/galleryReorder": reorder,
    "./ReorderablePhotos": {
      ReorderablePhotos: (props) => ({
        type: "ReorderablePhotos",
        props: {
          ...props,
          children: props.keys.map((key, index) =>
            props.children(key, index, null),
          ),
        },
      }),
    },
    "./EntityImage": { EntityImage: "EntityImage" },
    "./ui": { Button: "Button", Card: "Card", Label: "Label", Muted: "Muted" },
    "./Sheet": { Sheet: "Sheet" },
    "./LoadingState": { LoadingState: "LoadingState" },
    "../lib/i18n": { useT: () => (s) => s },
    "../hooks/useUnsavedChanges": { useUnsavedChanges: () => {} },
  });
  const render = () => {
    cursor = 0;
    return PhotoGallery({
      loadError: parentError,
      entity: "SERVICE",
      id: "service-a",
      authorize: async () => {
        access++;
        if (denied) throw Error("denied");
      },
      refreshEntity: async () => {},
    });
  };
  const button = (label) =>
    nodes(render()).find(
      (n) =>
        n.type === "Button" &&
        (n.props.label === label ||
          n.props.accessibilityLabel?.startsWith(label + " —")),
    );
  return {
    render,
    drop: (keys, expected) =>
      nodes(render())
        .find((n) => n.type === "ReorderablePhotos")
        .props.onReorder(keys, expected),
    button,
    writes,
    query,
    get access() {
      return access;
    },
    get refreshes() {
      return refreshes;
    },
  };
}
test("gallery blocks duplicate taps, rechecks access and refreshes after a saved cover change", async () => {
  const f = fixture();
  const b = f.button("Make cover");
  b.props.onPress();
  b.props.onPress();
  await settle();
  assert.equal(f.writes.length, 1);
  assert.equal(f.writes[0].url, "/upload/gallery/SERVICE/service-a");
  assert.equal(
    JSON.stringify(f.writes[0].body),
    JSON.stringify({ expected: ["a", "b"], keys: ["b", "a"] }),
  );
  assert.equal(f.refreshes, 1);
  assert.equal(f.access, 2);
});
test("conflict or lost gallery response requires refresh before another mutation", async () => {
  const f = fixture({ fail: true });
  f.button("Make cover").props.onPress();
  await settle();
  assert.equal(f.button("Make cover").props.disabled, true);
  f.button("Make cover").props.onPress();
  await settle();
  assert.equal(f.writes.length, 1);
  f.button("Refresh photos").props.onPress();
  await settle();
  assert.equal(f.button("Make cover").props.disabled, false);
});
test("denied fresh access prevents gallery writes even on a previously mounted page", async () => {
  const f = fixture({ denied: true });
  f.button("Make cover").props.onPress();
  await settle();
  assert.equal(f.writes.length, 0);
});
test("gallery removal requires confirmation and uses the same conflict-safe mutation", async () => {
  const f = fixture();
  f.button("Remove").props.onPress();
  assert.equal(f.writes.length, 0);
  nodes(f.render())
    .find((n) => n.type === "Button" && n.props.variant === "danger")
    .props.onPress();
  await settle();
  assert.equal(f.writes.length, 1);
  assert.equal(JSON.stringify(f.writes[0].body.keys), '["b"]');
});
test("a full gallery prevents new selection while keeping upload confirmation and refresh recovery enabled", () => {
  const f = fixture({ full: true });
  const upload = nodes(f.render()).find((n) => n.type === "EntityImage");
  assert.equal(upload.props.chooseDisabled, true);
  assert.equal(upload.props.disabled, false);
  assert.equal(upload.props.canRemove, false);
});

test("drag drop saves one permutation with its original snapshot and fresh permission check", async () => {
  const f = fixture();
  await f.drop(["b", "a"], ["a", "b"]);
  assert.equal(f.writes.length, 1);
  assert.equal(
    JSON.stringify(f.writes[0].body),
    JSON.stringify({ expected: ["a", "b"], keys: ["b", "a"] }),
  );
  assert.equal(f.access, 2);
});
test("no-op drops do not write; stale drops retain their original expected order", async () => {
  const f = fixture();
  await f.drop(["a", "b"], ["a", "b"]);
  assert.equal(f.writes.length, 0);
  f.query.data.keys = ["a", "b", "new"];
  await f.drop(["b", "a"], ["a", "b"]);
  assert.equal(JSON.stringify(f.writes[0].body.expected), '["a","b"]');
});
test("drag cannot bypass denied access or repeat an uncertain write", async () => {
  const denied = fixture({ denied: true });
  await denied.drop(["b", "a"], ["a", "b"]);
  assert.equal(denied.writes.length, 0);
  const failed = fixture({ fail: true });
  await failed.drop(["b", "a"], ["a", "b"]);
  await failed.drop(["b", "a"], ["a", "b"]);
  assert.equal(failed.writes.length, 1);
});


test("cached gallery read failures retain photos but block edits until a successful refresh", async () => {
  const f = fixture();
  f.button("Remove").props.onPress();
  f.query.error = new Error("503");
  const tree = nodes(f.render());
  assert.equal(tree.filter((node) => node.type === "Image").length, 2);
  assert.equal(tree.find((node) => node.type === "ReorderablePhotos").props.disabled, true);
  assert.equal(tree.find((node) => node.type === "EntityImage").props.disabled, true);
  for (const label of ["Make cover", "Move later", "Remove"]) {
    assert.equal(f.button(label).props.disabled, true);
  }
  const confirm = tree.find((node) => node.type === "Button" && node.props.variant === "danger");
  assert.equal(confirm.props.disabled, true);
  confirm.props.onPress();
  f.button("Make cover").props.onPress();
  await f.drop(["b", "a"], ["a", "b"]);
  await settle();
  assert.equal(f.writes.length, 0);
  assert.equal(f.button("Refresh photos").props.disabled, false);
  f.query.refetch = async () => { f.query.error = null; return {}; };
  f.button("Refresh photos").props.onPress();
  await settle();
  assert.equal(f.button("Make cover").props.disabled, false);
  assert.equal(nodes(f.render()).find((node) => node.type === "EntityImage").props.disabled, false);
  f.button("Make cover").props.onPress();
  await settle();
  assert.equal(f.writes.length, 1);
});

test('open removal sheet exposes read recovery without closing or writing',async()=>{
 const f=fixture();f.button('Remove').props.onPress();f.query.error=Error('Offline');
 const sheet=nodes(f.render()).find(n=>n.type==='Sheet');const inner=nodes(sheet.props.children);
 assert.ok(inner.some(n=>n.props.accessibilityRole==='alert'));
 const retry=inner.find(n=>n.props.label==='Refresh photos');assert.ok(retry);assert.equal(retry.props.disabled,false);
 f.query.refetch=async()=>{f.query.error=null;return {}};retry.props.onPress();await settle();
 assert.ok(nodes(f.render()).some(n=>n.type==='Sheet'));assert.equal(f.writes.length,0);
 assert.equal(nodes(f.render()).find(n=>n.type==='Button'&&n.props.variant==='danger').props.disabled,false);
});
test('a removed photo in an open confirmation requests refresh rather than throwing or writing',async()=>{
 const f=fixture();f.button('Remove').props.onPress();f.query.data.keys=['b'];
 nodes(f.render()).find(n=>n.type==='Button'&&n.props.variant==='danger').props.onPress();await settle();
 assert.equal(f.writes.length,0);const sheet=nodes(f.render()).find(n=>n.type==='Sheet');
 assert.ok(nodes(sheet.props.children).some(n=>n.props.label==='Refresh photos'));
 assert.equal(nodes(sheet.props.children).find(n=>n.props.variant==='danger').props.disabled,true);
});


test('cached gallery denial hides photos and clears an open removal after recovery',async()=>{
 const f=fixture();f.button('Remove').props.onPress();f.query.error={isAxiosError:true,response:{status:403}};
 let tree=nodes(f.render());assert.equal(tree.some(n=>['Image','Sheet','EntityImage','ReorderablePhotos'].includes(n.type)),false);
 f.query.refetch=async()=>{f.query.error=null;return{}};tree.find(n=>n.type==='ErrorState').props.onRetry();await settle();
 tree=nodes(f.render());assert.equal(tree.some(n=>n.type==='Sheet'),false);assert.equal(tree.filter(n=>n.type==='Image').length,2);assert.equal(f.writes.length,0);
});
test('failed parent read locks gallery direct mutations and uploads',async()=>{
 const f=fixture({parentError:'Offline'});const tree=nodes(f.render());assert.equal(tree.find(n=>n.type==='EntityImage').props.disabled,true);
 f.button('Make cover').props.onPress();await f.drop(['b','a'],['a','b']);await settle();assert.equal(f.writes.length,0);
});
