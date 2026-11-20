import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
function load(path, deps = {}, extra = {}) {
  const exports = {};
  vm.runInNewContext(compile(readFileSync(path, "utf8")), {
    exports,
    Intl,
    URL,
    require: (k) => deps[k],
    ...extra,
  });
  return exports;
}
const money = load("src/lib/money.ts");
const model = load("src/lib/branchForm.ts", { "./money": money, "./paymentPolicyForm": load("src/lib/paymentPolicyForm.ts") });
const jsx = (type, props) => ({ type, props });
function nodes(n) {
  if (Array.isArray(n)) return n.flatMap(nodes);
  if (!n || typeof n !== "object" || !n.props) return [];
  return [n, ...nodes(n.props.children)];
}
function workspace({ canEdit = true, width = 390 } = {}) {
  const states = [],
    refs = [],
    events = [],
    exports = {};
  const effectDeps=[];let effectIndex=0,pendingEffects=[];
  let index = 0,
    refIndex = 0,
    leave,
    gate = false,
    hold;
  const branch = {
    id: "branch-a",
    name: "Downtown",
    is_active: true,
    timezone: "America/New_York",
    phone: "",
    email: "",
    description: "",
    org_policy_defaults: { cancellation_tiers: true, no_show_fee: true },
    opening_hours: null,
    customer_payment_policy_override: null,
    public_booking_enabled_override: null,
  };
  let stored = { ...branch };
  const org = { id: "org-a", branch_scope: null },
    user = { id: "user-a" };
  const state = { organization: org, mode: "management" };
  const permits = (_o, permissions) =>
    canEdit ||
    !permissions.some((p) =>
      ["UPDATE_BRANCH", "CREATE_BRANCH", "MANAGE_ORG_SETTINGS"].includes(p),
    );
  const api = {
    get: async () => ({ data: stored }),
    post: async (_url,body)=>{events.push({create:body});return {data:{...body,id:"qa-created"}};},
    patch: async (_url, body) => {
      events.push(body);
      if (hold) await hold;
      stored = { ...stored, ...body };
      return { data: stored };
    },
  };
  const deps = {
    react: {
      useState: (initial) => {
        const i = index++;
        if (!(i in states))
          states[i] = typeof initial === "function" ? initial() : initial;
        return [
          states[i],
          (next) => {
            states[i] = typeof next === "function" ? next(states[i]) : next;
          },
        ];
      },
      useEffect: (effect,deps)=>{const i=effectIndex++;if(!effectDeps[i]||deps.some((d,j)=>!Object.is(d,effectDeps[i][j])))pendingEffects.push(effect);effectDeps[i]=deps;},
      useRef: (initial) => (refs[refIndex++] ??= { current: initial }),
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      View: "View",
      Pressable: "Pressable",
      Linking: { openURL: async () => {} },
      useWindowDimensions: () => ({ width, fontScale: 1 }),
    },
    "expo-router": {
      router: { replace: (v) => events.push(v), canGoBack: () => false },
    },
    "@tanstack/react-query": {
      useQueryClient: () => ({ invalidateQueries() {} }),
    },
    "../design/theme": {
      useTheme: () => ({ colors: {}, dark: true }),
      fonts: { medium: "Inter" },
    },
    "../lib/session": {
      api,
      errorText: (e) => e.message,
      useSession: Object.assign((f) => f({ user }), {
        getState: () => ({ user }),
      }),
    },
    "../lib/organizations": {
      permits,
      useOrganization: Object.assign((f) => f(state), {
        getState: () => state,
      }),
    },
    "../lib/i18n": { useT: () => (s) => s },
    "../lib/branchForm": model,
    "../lib/organizationValidation": load("src/lib/organizationValidation.ts"),
    "../lib/customerForm": {
      customerWriteUncertain: (status) => !status || status >= 500,
    },
    "../lib/photos": { canManagePhotos: () => canEdit },
    "../lib/toast": { showSuccess: () => events.push("success") },
    "../lib/unsavedChanges": {
      requestLeave: (action) => {
        if (gate) leave = action;
        else action();
      },
    },
    "../hooks/useUnsavedChanges": { useUnsavedChanges() {} },
  };
  const source = readFileSync("src/components/BranchEditor.tsx", "utf8");
  const ast = ts.createSourceFile(
    "branch.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  for (const item of ast.statements)
    if (ts.isImportDeclaration(item)) {
      const path = item.moduleSpecifier.text;
      if (!(path in deps))
        deps[path] = Object.fromEntries(
          (item.importClause?.namedBindings?.elements ?? []).map((n) => [
            n.name.text,
            n.name.text,
          ]),
        );
    }
  vm.runInNewContext(compile(source + "\nexports.Form = Form;"), {
    exports,
    Intl,
    URL,
    require: (k) => deps[k],
  });
  const render = (extra = {}) => {
    index = 0;
    refIndex = 0;effectIndex=0;pendingEffects=[];
    return nodes(
      exports.Form({
        branch,
        defaults: branch.org_policy_defaults,
        reload: async () => {},
        ...extra,
      }),
    );
  };
  return {
    render,
    events,
    flushEffects(){const effects=pendingEffects;pendingEffects=[];effects.forEach(effect=>effect());},
    branch,
    block() {
      gate = true;
    },
    accept() {
      gate = false;
      leave();
    },
    defer(p) {
      hold = p;
    },
    field: (label) =>
      render().find((n) => n.type === "Field" && n.props.label === label),
    button: (label) =>
      render().find((n) => n.type === "Button" && n.props.label === label),
  };
}
test("branch workspace has the website tab order, named heading and top save/discard actions", () => {
  const f = workspace(),
    tree = f.render();
  assert.equal(
    tree.find((n) => n.type === "PageHeader").props.title,
    "Edit · Downtown",
  );
  assert.deepEqual(
    Array.from(tree.find((n) => n.type === "Tabs").props.items, (x) => x.label),
    [
      "Details",
      "Policies & booking",
      "Hours",
      "Workers",
      "Services",
      "Reviews",
      "Translations",
    ],
  );
  assert.deepEqual(
    tree
      .filter((n) => n.type === "Card" && n.props.title)
      .map((n) => n.props.title),
    ["Basic info", "Contact", "Address", "Location preview"],
  );
  assert.equal(f.button("Save changes").props.disabled, true);
  assert.equal(f.field("Branch name").props.required, true);
});
test("discard restores the branch draft and a blocked tab change keeps Details visible", () => {
  const f = workspace();
  f.field("Branch name").props.onChangeText("Changed");
  assert.equal(f.button("Save changes").props.disabled, false);
  f.block();
  f.render()
    .find((n) => n.type === "Tabs")
    .props.onChange("hours");
  assert.equal(
    f.render().find((n) => n.type === "Tabs").props.value,
    "details",
  );
  f.button("Discard changes").props.onPress();
  assert.equal(f.field("Branch name").props.value, "Downtown");
  f.accept();
  assert.ok(f.render().some((n) => n.type === "BranchExceptions"));
});
test("branch saves stay in the editor, use persisted normalization and suppress duplicate writes", async () => {
  const f = workspace();
  let release;
  f.defer(new Promise((resolve) => (release = resolve)));
  f.field("Branch name").props.onChangeText("  Uptown  ");
  f.button("Save changes").props.onPress();
  f.button("Save changes").props.onPress();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(f.events.filter((e) => e && typeof e === "object").length, 1);
  assert.equal(f.field("Branch name").props.editable, false);
  release();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(f.field("Branch name").props.value, "Uptown");
  assert.equal(f.button("Save changes").props.disabled, true);
  f.field("Branch name").props.onChangeText("Midtown");
  f.button("Save changes").props.onPress();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(f.field("Branch name").props.value, "Midtown");
});
test("branch read-only access does not expose mutation controls or translations", () => {
  const f = workspace({ canEdit: false }),
    tree = f.render();
  assert.equal(f.button("Save changes"), undefined);
  assert.equal(f.field("Branch name").props.editable, false);
  assert.equal(
    tree
      .find((n) => n.type === "Tabs")
      .props.items.some((t) => t.value === "translations"),
    false,
  );
});
test("worker and service tabs render independently and reviews remain reachable", () => {
  const f = workspace();
  for (const tab of ["workers", "services"]) {
    f.render()
      .find((n) => n.type === "Tabs")
      .props.onChange(tab);
    assert.equal(
      f.render().find((n) => n.type === "BranchTools").props.section,
      tab,
    );
  }
  f.render()
    .find((n) => n.type === "Tabs")
    .props.onChange("reviews");
  assert.ok(f.render().find((n) => n.type === "RecordActivity").props.reviews);
});
test("branch status remains part of the validated save payload", () => {
  const draft = model.branchDraft();
  draft.name = "Branch";
  assert.equal(model.branchPayload(draft).is_active, true);
  draft.is_active = false;
  assert.equal(model.branchPayload(draft).is_active, false);
});


test("branch edit alias admits branch viewers to the existing read-only editor", () => {
  const route = load("src/app/branch/edit/[id].tsx", {
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "expo-router": { useLocalSearchParams: () => ({ id: "branch-a" }) },
    "../../../components/OrganizationGate": { OrganizationGate: "OrganizationGate" },
    "../../../components/BranchEditor": { BranchEditor: "BranchEditor" },
  });
  const tree = route.default();
  assert.equal(tree.type, "OrganizationGate");
  assert.deepEqual(Array.from(tree.props.permissions), ["VIEW_BRANCHES"]);
  assert.equal(tree.props.children.type, "BranchEditor");
  assert.equal(tree.props.children.props.id, "branch-a");
});

test("branch cached GET failure preserves draft and locks save until recovery", async () => {
  const f = workspace();
  f.render().find(n => n.type === "Field" && n.props.label === "Branch name").props.onChangeText("Unsaved branch name");
  let n = f.render({ loadError: "Offline", retry() {} });
  assert.equal(n.find(n => n.type === "Field" && n.props.label === "Branch name").props.value, "Unsaved branch name");
  assert.equal(n.find(n => n.type === "Field" && n.props.label === "Branch name").props.editable, false);
  assert.ok(n.some(n => n.type === "ErrorState"));
  n.find(n => n.props.label === "Save changes").props.onPress();
  await Promise.resolve();
  assert.equal(f.events.length, 0);
  n = f.render();
  assert.equal(n.find(n => n.type === "Field" && n.props.label === "Branch name").props.value, "Unsaved branch name");
  assert.equal(n.find(n => n.type === "Field" && n.props.label === "Branch name").props.editable, true);
});

test("Details and Policies share the branch draft without asking to discard it", () => {
  const f = workspace();
  f.field("Branch name").props.onChangeText("Unsaved location");
  f.block();
  f.render().find(n => n.type === "Tabs").props.onChange("policies");
  assert.equal(f.render().find(n => n.type === "Tabs").props.value, "policies");
  f.render().find(n => n.type === "Tabs").props.onChange("details");
  assert.equal(f.field("Branch name").props.value, "Unsaved location");
  assert.equal(f.button("Save changes").props.disabled, false);
  f.render().find(n => n.type === "Tabs").props.onChange("hours");
  assert.equal(f.render().find(n => n.type === "Tabs").props.value, "details");
  assert.equal(f.events.length, 0);
});

test('new branch action stays enabled and exposes persistent inline errors before writing',async()=>{
 const f=workspace();const render=()=>f.render({branch:undefined,defaults:{no_show_fee:false,cancellation_tiers:false}});
 const button=()=>render().find(n=>n.props.label==='Create branch');
 assert.equal(render().find(n=>n.type==='Screen').props.keyboardShouldPersistTaps,'always');
 assert.equal(button().props.disabled,false);await button().props.onPress();
 assert.equal(render().find(n=>n.type==='Field'&&n.props.label==='Branch name').props.error,'Enter a branch name.');
 render().find(n=>n.type==='Field'&&n.props.label==='Branch name').props.onChangeText('QA branch');
 await button().props.onPress();assert.equal(render().find(n=>n.type==='Field'&&n.props.label==='No-show fee ($)').props.error,'Set a no-show fee; the organization has no default.');assert.equal(render().filter(n=>n.props.children==='Set a no-show fee; the organization has no default.').length,0);assert.ok(render().some(n=>n.props.children==='Check the highlighted fields.'));
 assert.equal(f.events.includes('success'),false);
});

test('first branch reveals missing policies together and submits valid fee and tier with fake storage',async()=>{
 const f=workspace();const options={branch:undefined,defaults:{no_show_fee:false,cancellation_tiers:false}};const render=()=>f.render(options);
 const button=label=>render().find(n=>n.props.label===label);const field=label=>render().find(n=>n.type==='Field'&&n.props.label===label);
 field('Branch name').props.onChangeText('QA branch');button('Create branch').props.onPress();
 assert.equal(field('No-show fee ($)').props.required,true);
 assert.equal(field('No-show fee ($)').props.error,'Set a no-show fee; the organization has no default.');
 const tierError=render().find(n=>n.props.children==='Add a cancellation tier; the organization has no default.');assert.ok(tierError);assert.equal(tierError.props.accessibilityRole,'alert');
 field('No-show fee ($)').props.onChangeText('0');button('Create branch').props.onPress();await new Promise(resolve=>setImmediate(resolve));assert.equal(f.events.some(e=>e?.create),false);assert.ok(render().some(n=>n.props.children==='Add a cancellation tier; the organization has no default.'));button('Add tier').props.onPress();field('Label').props.onChangeText('Any time');
 button('Create branch').props.onPress();await new Promise(resolve=>setImmediate(resolve));
 const write=f.events.find(e=>e?.create);assert.ok(write);assert.equal(write.create.no_show_fee,0);assert.equal(write.create.cancellation_tiers.length,1);assert.equal(write.create.cancellation_tiers[0].refund_pct,100);
});

test('empty cancellation label highlights the exact required field and correction clears it',()=>{
 const f=workspace();const render=()=>f.render({branch:undefined,defaults:{no_show_fee:false,cancellation_tiers:false}});const field=label=>render().find(n=>n.type==='Field'&&n.props.label===label);const button=label=>render().find(n=>n.props.label===label);
 field('Branch name').props.onChangeText('QA tier');button('Create branch').props.onPress();field('No-show fee ($)').props.onChangeText('0');button('Add tier').props.onPress();button('Create branch').props.onPress();
 assert.equal(field('Label').props.error,'Enter a label for this tier.');assert.equal(field('Label').props.required,true);assert.equal(field('Label').props.placeholder,'For example, 24 hours before');assert.equal(field('Notice (hours)').props.error,undefined);assert.equal(field('Refund (%)').props.error,undefined);
 field('Label').props.onChangeText('24 hours before');assert.equal(field('Label').props.error,undefined);assert.equal(f.events.some(e=>e?.create),false);
});
test('cancellation tier errors identify invalid notice, refund and duplicate periods',()=>{
 const invalid=model.branchTierErrors([{label:'',hours:'-1',refund:'101'},{label:'Valid',hours:'24',refund:'100'},{label:'Valid',hours:'24',refund:'2.345'}]);
 assert.equal(invalid['tier-0-label'],'Enter a label for this tier.');assert.ok(invalid['tier-0-hours']);assert.ok(invalid['tier-0-refund']);assert.equal(invalid['tier-2-hours'],'Each cancellation tier needs a different notice period.');assert.ok(invalid['tier-2-refund']);assert.equal(Object.keys(model.branchTierErrors([{label:'24 hours before',hours:'24',refund:'100'}])).length,0);
});

 test('validation focuses once per submit without stealing focus on subsequent edits',()=>{
 const f=workspace();const render=()=>f.render({branch:undefined,defaults:{no_show_fee:true,cancellation_tiers:true}});
 let focused=0;
 const mount=()=>{const tree=render();tree.find(n=>n.type==='Field'&&n.props.label==='Branch name').props.inputRef({focus(){focused++;}});f.flushEffects();return tree;};
 mount().find(n=>n.props.label==='Create branch').props.onPress();mount();assert.equal(focused,1);
 mount().find(n=>n.type==='Field'&&n.props.label==='Email').props.onChangeText('bad');mount();assert.equal(focused,1);
 mount().find(n=>n.props.label==='Create branch').props.onPress();mount();assert.equal(focused,2);
 });
