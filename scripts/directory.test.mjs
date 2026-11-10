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
      Intl,
      require: (k) => {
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
const model = load("src/lib/directory.ts", { "./organizations": orgs });
const { directoryParams, canDirectoryAction, directoryMutation } = model;
const org = {
  id: "org-a",
  role: { name: "MANAGER" },
  branch_scope: null,
  effective_permissions: [
    "UPDATE_SERVICE",
    "DELETE_SERVICE",
    "UPDATE_BRANCH",
    "DELETE_BRANCH",
    "DELETE_CUSTOMER",
  ],
};
test("directory filters use each backend contract, never filter only the visible page", () => {
  assert.equal(
    directoryParams("services", "inactive", "cat-a", true, 2, 20, " cut ")
      .active,
    "inactive",
  );
  assert.equal(
    directoryParams("services", "inactive", "cat-a", true, 2, 20, " cut ")
      .category,
    "cat-a",
  );
  assert.equal(
    directoryParams("services", "all", "", false, 2, 20, "").booking_type,
    "APPOINTMENT",
  );
  assert.equal(
    directoryParams("branches", "inactive", "", false, 2, 20, "").is_active,
    false,
  );
  assert.equal(
    directoryParams("branches", "all", "", false, 2, 20, "").is_active,
    undefined,
  );
  assert.equal(
    directoryParams("customers", "guest", "", false, 3, 50, "").linked,
    "guest",
  );
  assert.equal(
    directoryParams("customers", "linked", "", false, 3, 50, "").pageSize,
    50,
  );
  assert.equal(
    directoryParams("customers", "all", "", false, 1, 20, "").linked,
    undefined,
  );
});
test("global service actions are denied to branch-scoped roles; branch actions stay within assigned scope", () => {
  const scoped = { ...org, branch_scope: ["branch-a"] };
  assert.equal(
    canDirectoryAction(scoped, "services", "activate", "service-a"),
    false,
  );
  assert.equal(
    canDirectoryAction(scoped, "services", "remove", "service-a"),
    false,
  );
  assert.equal(
    canDirectoryAction(scoped, "branches", "deactivate", "branch-a"),
    true,
  );
  assert.equal(
    canDirectoryAction(scoped, "branches", "remove", "branch-b"),
    false,
  );
  assert.equal(
    canDirectoryAction(org, "customers", "activate", "customer-a"),
    false,
  );
  assert.equal(
    canDirectoryAction(org, "customers", "remove", "customer-a"),
    true,
  );
  assert.equal(
    canDirectoryAction(
      { ...org, effective_permissions: ["VIEW_CUSTOMERS"] },
      "customers",
      "remove",
      "customer-a",
    ),
    false,
  );
});
test("service lifecycle payload requires a reason or an explicit activation mode", () => {
  assert.throws(
    () => directoryMutation("services", "deactivate", "s", "", "RESTORE"),
    /Reason/,
  );
  assert.equal(
    directoryMutation("services", "deactivate", "s", " seasonal ", "RESTORE")
      .body.reason,
    "seasonal",
  );
  const fresh = directoryMutation(
    "services",
    "activate",
    "s",
    "",
    "START_FRESH",
  );
  assert.equal(fresh.path, "/services/s/toggle");
  assert.equal(fresh.body.activation_mode, "START_FRESH");
  assert.equal(
    directoryMutation("branches", "deactivate", "b", "", "RESTORE").body
      .is_active,
    false,
  );
  assert.equal(
    directoryMutation("customers", "remove", "c", " duplicate ", "RESTORE").body
      .reason,
    "duplicate",
  );
});
const jsx = (type, props) => ({ type, props });
function nodes(n) {
  return !n || typeof n !== "object"
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [n, ...nodes(n.props?.children)];
}
function fixture({ failure = false, preflight } = {}) {
  let cursor = 0,
    closed = 0,
    reads = 0,
    refreshes = 0;
  const cleanups = [];
  const hooks = [],
    writes = [],
    notices = [];
  const state = { organization: { ...org }, mode: "management" };
  const session = { user: { id: "user-a" } };
  const useOrganization = Object.assign((fn) => fn(state), {
    getState: () => state,
  });
  const useSession = Object.assign((fn) => fn(session), {
    getState: () => session,
  });
  const { DirectoryActions } = load("src/components/DirectoryActions.tsx", {
    "../hooks/useUnsavedChanges": { useUnsavedChanges: (_draft, busy) => { state.navigationBusy = busy; } },
    react: {
      useLayoutEffect(fn) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup); },
      useState(init) {
        const i = cursor++;
        if (!(i in hooks)) hooks[i] = init;
        return [hooks[i], (v) => (hooks[i] = v)];
      },
      useRef(init) {
        const i = cursor++;
        hooks[i] ??= { current: init };
        return hooks[i];
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "@tanstack/react-query": {
      useQueryClient: () => ({ invalidateQueries: async () => {} }),
    },
    "./Sheet": { Sheet: "Sheet" },
    "./PageElements": {ErrorState:"ErrorState"},
    "./ui": { Button: "Button", Label: "Label", Muted: "Muted" },
    "./Field": { Field: "Field" },
    "./WorkflowControls": { OptionPicker: "Picker" },
    "./ServiceActivationChoices": { ServiceActivationChoices: "ActivationChoices" },
    "../lib/session": {
      useSession,
      errorText: (_, fallback) => fallback,
      api: {
        get: async () => {
          reads++;
          if (preflight) await preflight;
          return { data: { is_active: true } };
        },
        post: async (url, body) => {
          writes.push({ url, body });
          if (failure) throw Error("lost");
        },
      },
    },
    "../lib/organizations": { useOrganization },
    "../lib/directory": model,
    "../lib/customerForm": {
      customerWriteUncertain: (status) => status == null || status >= 500,
    },
    "../lib/toast": { showSuccess: (message) => notices.push(message) },
    "../lib/i18n": { useT: () => (s) => s },
  });
  const render = (extra={}) => {
    cursor = 0;
    return DirectoryActions({
      kind: "services",
      target: { id: "service-a", name: "Haircut", is_active: true },
      onClose: () => closed++,
      refresh: async () => {
        refreshes++;
      },
      ...extra,
    });
  };
  const press = (label) => {
    const n = nodes(render()).find(
      (n) => n.type === "Button" && n.props.label === label,
    );
    assert.ok(n, label);
    n.props.onPress();
  };
  return {
    render,
    unmount: () => cleanups.forEach(cleanup => cleanup()),
    press,
    state,
    writes,
    notices,
    get closed() {
      return closed;
    },
    get reads() {
      return reads;
    },
    get refreshes() {
      return refreshes;
    },
  };
}
test("confirmation cannot write without a reason, and repeated taps submit once", async () => {
  const f = fixture();
  f.press("Deactivate");
  let tree = f.render();
  assert.equal(
    nodes(tree).find(
      (n) => n.type === "Button" && n.props.label === "Deactivate",
    ).props.disabled,
    true,
  );
  nodes(tree)
    .find((n) => n.type === "Field")
    .props.onChangeText("Seasonal");
  const confirm = nodes(f.render()).find(
    (n) => n.type === "Button" && n.props.label === "Deactivate",
  );
  confirm.props.onPress();
  confirm.props.onPress();
  await new Promise(setImmediate);
  assert.equal(f.writes.length, 1);
  assert.equal(f.writes[0].body.reason, "Seasonal");
  assert.equal(f.notices.length, 1);
  assert.equal(f.closed, 1);
});
test("uncertain lifecycle writes show no success and closing first refreshes the list", async () => {
  const f = fixture({ failure: true });
  f.press("Deactivate");
  nodes(f.render())
    .find((n) => n.type === "Field")
    .props.onChangeText("Seasonal");
  f.press("Deactivate");
  await new Promise(setImmediate);
  assert.equal(f.writes.length, 1);
  assert.equal(f.notices.length, 0);
  assert.equal(f.closed, 0);
  assert.ok(
    nodes(f.render()).some((n) => n.props?.label === "Refresh and close"),
  );
  f.render().props.onClose();
  await new Promise(setImmediate);
  assert.equal(f.refreshes, 1);
  assert.equal(f.closed, 1);
  assert.equal(f.writes.length, 1);
});
test("workspace changes while the confirmation is open prevent the write", async () => {
  const f = fixture();
  f.press("Deactivate");
  nodes(f.render())
    .find((n) => n.type === "Field")
    .props.onChangeText("Seasonal");
  const confirm = nodes(f.render()).find(
    (n) => n.type === "Button" && n.props.label === "Deactivate",
  );
  f.state.organization = { ...org, id: "org-b" };
  confirm.props.onPress();
  await new Promise(setImmediate);
  assert.equal(f.reads, 0);
  assert.equal(f.writes.length, 0);
  assert.equal(f.notices.length, 0);
});


test("service category filter waits for successful category loading and recovers after retry", async () => {
  let categoryState = { isPending: true, data: undefined, error: null };
  let retries = 0;
  const componentNames = {
    "./ServiceDirectoryCard": ["ServiceDirectoryCard"],
    "./CustomerDirectoryRow": ["CustomerDirectoryRow"],
    "./SheetPresence": ["SheetPresence"],
    "../design/motion": ["EnterMotion"],
    "./ResponsiveGrid": ["ResponsiveGrid"],
    "./DirectoryActions": ["DirectoryActions"],
    "./WorkflowControls": ["OptionPicker"],
    "./LoadingState": ["LoadingState"],
    "./PageElements": ["PageHeader", "EmptyState", "ErrorState", "Tabs"],
    "./ListControls": ["Pagination", "SearchBar"],
    "react-native": ["Image", "Pressable", "View"],
    "lucide-react-native": ["MapPin", "Clock3", "ChevronRight", "MoreHorizontal", "Phone", "Mail", "Star", "Plus", "Tags", "ArrowRight"],
    "./ui": ["Screen", "Card", "Label", "Muted", "Button"],
  };
  const deps = Object.fromEntries(Object.entries(componentNames).map(([path, names]) => [path, Object.fromEntries(names.map(name => [name, name]))]));
  Object.assign(deps, {
    axios:{isAxiosError:e=>!!e?.isAxiosError},
    "react/jsx-runtime": { jsx, jsxs: jsx },
    react: { useState: value => [value, () => {}], useEffect() {} },
    "../design/theme": { fonts: {}, useTheme: () => ({ colors: {} }) },
    "../lib/directory": model,
    "../lib/preferences": { usePreferences: fn => fn({ locale: "en" }) },
    "../lib/i18n": { useT: () => s => s },
    "../lib/organizations": { useOrganization: fn => fn({ organization: org }), permits: () => true },
    "../lib/session": { useSession: fn => fn({ user: { id: "user-a" } }), errorText: (_error, fallback) => fallback },
    "expo-router": { router: { push() {} } },
    "../hooks/usePaginatedQuery": { usePaginatedQuery: () => ({ data: undefined, isPending: true, displayPage: 1 }) },
    "@tanstack/react-query": { useQuery: () => ({ ...categoryState, refetch: async () => { retries++; categoryState = { isPending: false, error: null, data: [{ id: "category-a", name: "Hair" }] }; } }) },
  });
  const { Directory } = load("src/components/Directory.tsx", deps);
  const render = () => nodes(Directory({ kind: "services" }));
  const picker = () => render().find(n => n.type === "OptionPicker");
  assert.equal(picker().props.disabled, true);
  categoryState = { isPending: false, data: undefined, error: Error("network") };
  assert.equal(picker().props.disabled, true);
  const error = render().find(n => n.type === "ErrorState");
  assert.equal(error.props.message, "Unable to load categories.");
  await error.props.onRetry();
  assert.equal(retries, 1);
  assert.equal(picker().props.disabled, false);
  assert.equal(picker().props.options[1].label, "Hair");
  categoryState = { ...categoryState, error: Error("refresh failed") };
  assert.equal(picker().props.disabled, true);
  assert.equal(picker().props.options[1].label, "Hair");
});

test('directory confirmation keeps draft and reachable Retry while failed read prevents direct submit',async()=>{
 const f=fixture();f.press('Deactivate');nodes(f.render()).find(n=>n.type==='Field').props.onChangeText('Seasonal draft');
 let recovered=false;const props={loadError:'Offline',retry:()=>{recovered=true;}};
 let tree=nodes(f.render(props));assert.equal(tree.find(n=>n.type==='Field').props.value,'Seasonal draft');assert.equal(tree.find(n=>n.type==='Field').props.editable,false);
 const submit=tree.find(n=>n.type==='Button'&&n.props.label==='Deactivate');assert.equal(submit.props.disabled,true);submit.props.onPress();await new Promise(setImmediate);assert.equal(f.writes.length,0);assert.equal(f.reads,0);
 assert.equal(tree.find(n=>n.type==='Button'&&n.props.label==='Cancel').props.disabled,false);tree.find(n=>n.type==='ErrorState').props.onRetry();assert.equal(recovered,true);tree=nodes(f.render());assert.equal(tree.find(n=>n.type==='Field').props.value,'Seasonal draft');assert.equal(tree.find(n=>n.type==='Button'&&n.props.label==='Deactivate').props.disabled,false);
});
test('read failure arriving during directory preflight prevents the mutation',async()=>{
 const f=fixture();f.press('Deactivate');nodes(f.render()).find(n=>n.type==='Field').props.onChangeText('Seasonal');nodes(f.render()).find(n=>n.type==='Button'&&n.props.label==='Deactivate').props.onPress();f.render({loadError:'Offline'});await new Promise(setImmediate);assert.equal(f.reads,1);assert.equal(f.writes.length,0);
});

test('directory hides an already-open cached action sheet on access denial and retains recoverable confirmation',()=>{
 let cursor=0;const hooks=[],effects=[],query={data:{items:[{id:'b',name:'Branch',is_active:true,timezone:'UTC',opening_hours:null}],total:1},displayPage:1,refetch(){query.error=null;}};
 const deps={axios:{isAxiosError:e=>!!e?.isAxiosError},react:{useState(init){const i=cursor++;if(!(i in hooks))hooks[i]=init;return[hooks[i],v=>hooks[i]=v];},useEffect:fn=>effects.push(fn)},'react/jsx-runtime':{jsx,jsxs:jsx},'../design/theme':{fonts:{},useTheme:()=>({colors:{}})},'../lib/directory':model,'../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},'../lib/i18n':{useT:()=>s=>s},'../lib/organizations':{useOrganization:fn=>fn({organization:org}),permits:()=>true},'../lib/session':{useSession:fn=>fn({user:{id:'u'}}),errorText:e=>e?.message},'../hooks/usePaginatedQuery':{usePaginatedQuery:()=>query},'@tanstack/react-query':{useQuery:()=>({data:[]})}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/components/Directory.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,setTimeout:()=>0,clearTimeout(){},require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const render=()=>{cursor=0;effects.length=0;const result=nodes(exports.Directory({kind:'branches'}));effects.forEach(fn=>fn());return result;};
 render().find(n=>n.props?.accessibilityLabel==='Actions for {{name}}').props.onPress();assert.ok(render().some(n=>n.type==='DirectoryActions'));
 query.error=Error('Offline');let tree=render(),sheet=tree.find(n=>n.type==='DirectoryActions');assert.equal(sheet.props.loadError,'Offline');assert.equal(sheet.props.target.id,'b');sheet.props.retry();assert.equal(render().find(n=>n.type==='DirectoryActions').props.loadError,undefined);
 for(const status of [401,403]){query.error={isAxiosError:true,response:{status},message:'Denied'};assert.equal(render().some(n=>n.type==='DirectoryActions'),false);query.error=null;assert.equal(render().some(n=>n.type==='DirectoryActions'),false);render().find(n=>n.props?.accessibilityLabel==='Actions for {{name}}').props.onPress();}
 const scope=org.branch_scope;
 try {
  org.branch_scope=[];
  assert.equal(render().some(n=>n.type==='DirectoryActions'),false);
  org.branch_scope=scope;
  assert.equal(render().some(n=>n.type==='DirectoryActions'),false);
  render().find(n=>n.props?.accessibilityLabel==='Actions for {{name}}').props.onPress();
  assert.ok(render().some(n=>n.type==='DirectoryActions'));
  const permissions=org.effective_permissions;
  try {
   org.effective_permissions=permissions.filter(p=>p!=='DELETE_BRANCH');
   assert.equal(render().some(n=>n.type==='DirectoryActions'),false);
   org.effective_permissions=permissions;
   assert.equal(render().some(n=>n.type==='DirectoryActions'),false);
  } finally { org.effective_permissions=permissions; }
 } finally { org.branch_scope=scope; }
});


test('directory pending action registers navigation lock until preflight and write settle', async () => {
 const f=fixture(); f.press('Deactivate');
 nodes(f.render()).find(n=>n.type==='Field').props.onChangeText('Seasonal');
 nodes(f.render()).find(n=>n.type==='Button' && n.props.label==='Deactivate').props.onPress();
 f.render(); assert.equal(f.state.navigationBusy,true);
 await new Promise(setImmediate); f.render(); assert.equal(f.state.navigationBusy,false);
 assert.equal(f.writes.length,1);
});


test('unmounted directory confirmation cannot send a mutation after its preflight resolves', async () => {
 let release; const preflight=new Promise(resolve=>{release=resolve;});
 const f=fixture({preflight}); f.press('Deactivate');
 nodes(f.render()).find(n=>n.type==='Field').props.onChangeText('Seasonal');
 f.press('Deactivate'); assert.equal(f.reads,1);
 f.unmount(); release(); await new Promise(setImmediate);
 assert.equal(f.writes.length,0); assert.equal(f.notices.length,0); assert.equal(f.closed,0);
});
