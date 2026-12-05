import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import ts from "typescript";
import {inviteDelivery} from "../src/lib/team/inviteDelivery.ts";
const jsx = (type, props) => ({ type, props });
const nodes = (n) =>
  Array.isArray(n)
    ? n.flatMap(nodes)
    : n?.props
      ? [n, ...nodes(n.props.children)]
      : [];
const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
const profile = {};
vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/team/profile.ts", "utf8"), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:profile});
function fixture(kind = "staff", staffBranches = []) {
  const person = {
    id: "staff-a",
    is_active: true,
    invite_status: "ACCEPTED",
    created_at: "2026-01-01",
    role: { id: "role-a", name: "MANAGER" },
    user: { id: "person-a", first_name: "Sam", last_name: "Person" },
    branches: staffBranches,
    latest_invite: null,
  };
  if (kind === "workers") { delete person.role; Object.assign(person,{profession:"Stylist",about:"Original",show_on_booking:true,accepts_tips:true,enable_sms:false,branches:[{branch_id:"secondary",branch_name:"Second",is_primary:false},{branch_id:"primary",branch_name:"First",is_primary:true},{branch_id:"inactive",branch_name:"Old",is_primary:false,is_active:false}]}); }
  const org = {
    id: "org-a",
    branch_scope: null,
    role: { name: "ORG_OWNER" },
    effective_permissions: [],
  };
  const access = { organization: org, mode: "management" },
    session = { user: { id: "actor-a" } };
  let effects = [];
  const states = [],
    refs = [],
    writes = [];
  let si = 0,
    ri = 0,
    options,
    queryHold,
    failWrite = false;
  const react = {
    useEffect(fn) { effects.push(fn); },
    useState(init) {
      const i = si++;
      if (!(i in states))
        states[i] = typeof init === "function" ? init() : init;
      return [
        states[i],
        (value) => {
          states[i] = typeof value === "function" ? value(states[i]) : value;
        },
      ];
    },
    useRef(init) {
      return (refs[ri++] ??= { current: init });
    },
  };
  const useOrg = Object.assign((fn) => fn(access), { getState: () => access }),
    useSession = Object.assign((fn) => fn(session), {
      getState: () => session,
    });
  const notices = [];
  let postError;
  const api = {
    post: async url => { writes.push({url}); if (postError) throw postError; },
    get: async () => {
      if (queryHold) await queryHold;
      return { data: person };
    },
    patch: async (url, body) => {
      writes.push({ url, body });
      if (failWrite) throw Error("response lost");
      return { data: person };
    },
  };
  const exports = {};
  const deps = {
    "../../../lib/team/inviteDelivery": {inviteDelivery},
    "../../../lib/team/shortcuts": {teamShortcutAllowed:()=>true},
    react,
    "../../../design/theme": {useTheme:()=>({colors:{}})},
    "../../../lib/team/profile": profile,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": {
      View: "View",
      useWindowDimensions: () => ({ width: 390 }),
    },
    "expo-router": { router: {}, useLocalSearchParams: () => ({}) },
    "@tanstack/react-query": {
      useQuery: (opts) => ({
        data: opts.queryKey.includes("active-roles")
          ? [
              { id: "role-a", name: "MANAGER", permissions: [] },
              { id: "role-b", name: "ASSISTANT", permissions: [] },
              { id: "owner", name: "ORG_OWNER", permissions: [] },
            ]
          : { overrides: [] },
      }),
      useMutation: (opts) => {
        options = opts;
        return {
          isPending: false,
          reset() {},
          mutate() {
            void opts
              .mutationFn()
              .then((result) => opts.onSuccess?.(result))
              .catch((error) => opts.onError?.(error))
              .finally(() => opts.onSettled?.());
          },
        };
      },
      useQueryClient: () => ({ invalidateQueries: async () => {} }),
    },
    "../../../lib/session": { api, useSession, errorText: (e) => e.message },
    "../../../lib/organizations": {
      useOrganization: useOrg,
      permits: () => true,
    },
    "../../../lib/i18n": { useT: () => (s) => s },
    "../../../hooks/useUnsavedChanges": { useUnsavedChanges() {} },
    "../../../lib/unsavedChanges": { requestLeave: (fn) => fn() },
    "../../../lib/team/model": {
      assignableRoles: (roles) => roles,
      humanizeRole: (s) => s,
      needsBranch: () => false,
    },
    "../../../lib/team/refreshAccess": { refreshTeamAccess: async () => {} },
    "../../../lib/photos": { canManagePhotos: () => false },
  };
  vm.runInNewContext(
    ts.transpileModule(readFileSync("src/app/team/[kind]/[id].tsx", "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText + "\nexports.Editor=Editor;",
    {
      exports,
      require: (key) => deps[key] ?? new Proxy({}, { get: (_, prop) => prop }),
      JSON,
      Date,
    },
  );
  const render = (activeTab = "profile") => {
    si = ri = 0;
    effects = [];
    return exports.Editor({ onInviteNotice:message=>notices.push(message), person, kind: kind === "staff" ? "staff" : "worker", activeTab, secondaryContent: jsx("SecondaryPanel",{}) });
  };
  const find = (tree, type, label) =>
    nodes(tree).find(
      (n) => n.type === type && (!label || n.props.label === label),
    );
  function prepare(roleId = "role-b") {
    let tree = render();
    find(tree, "OptionPicker", "Role").props.onChange(roleId);
    tree = render();
    find(tree, "MemberPermissions").props.controlled.onDraftChange({
      roleId,
      overrides: [{ permission: "VIEW_BOOKINGS", effect: "ALLOW" }],
      dirty: true,
      conflicts: false,
    });
    tree = render();
    find(tree, "Button", "Review changes").props.onPress();
    tree = render();
    find(tree, "Field", "Reason for change").props.onChangeText(
      "Role and access reviewed",
    );
    find(tree, "CheckField").props.onChange(true);
    tree = render();
    return find(tree, "Button", "Confirm");
  }
  return {
    notices,
    setPostError:error=>{postError=error;},
    person,
    render,
    runEffects() { for (const effect of effects) effect(); },
    find,
    prepare,
    writes,
    access,
    session,
    hold(p) {
      queryHold = p;
    },
    fail() {
      failWrite = true;
    },
    options: () => options,
  };
}
test("staff Configure saves role and permission exceptions atomically and blocks double taps", async () => {
  const f = fixture(),
    confirm = f.prepare();
  confirm.props.onPress();
  confirm.props.onPress();
  await flush();
  assert.equal(f.writes.length, 1);
  assert.equal(f.writes[0].body.role_id, "role-b");
  assert.deepEqual(
    JSON.parse(JSON.stringify(f.writes[0].body.permission_overrides)),
    [{ permission: "VIEW_BOOKINGS", effect: "ALLOW" }],
  );
  assert.equal(f.writes[0].body.confirm_role_change_clears_overrides, true);
});
test("staff Configure rechecks workspace and actor after loading current record", async () => {
  for (const kind of ["workspace", "actor"]) {
    const f = fixture();
    let release;
    f.hold(new Promise((r) => (release = r)));
    f.prepare().props.onPress();
    if (kind === "workspace") f.access.mode = "worker";
    else f.session.user = { id: "someone-else" };
    release();
    await flush();
    assert.equal(f.writes.length, 0);
  }
});
test("lost staff Configure response blocks replay until form is reopened", async () => {
  const f = fixture();
  f.fail();
  f.prepare().props.onPress();
  await flush();
  const confirm = f.find(f.render(), "Button", "Confirm");
  assert.equal(confirm.props.disabled, true);
  confirm.props.onPress();
  await flush();
  assert.equal(f.writes.length, 1);
});

test("discarding a worker draft preserves primary-first branches and clears dirty state", () => {
 const f=fixture("workers"); let tree=f.render();
 const ids=()=>Array.from(f.find(tree,"BranchSelection").props.value,b=>b.id);
 assert.deepEqual(ids(),["primary","secondary"]);
 f.find(tree,"Field","About").props.onChangeText("Temporary draft"); tree=f.render();
 assert.equal(f.find(tree,"Button","Save changes").props.disabled,false);
 f.find(tree,"Button","Discard changes").props.onPress(); tree=f.render();
 assert.deepEqual(ids(),["primary","secondary"]);
 assert.equal(f.find(tree,"Field","About").props.value,"Original");
 assert.equal(f.find(tree,"Button","Save changes").props.disabled,true);
 assert.equal(f.writes.length,0);
});

test("leaving worker profile after discard clears the draft while keeping a tab transition host", () => {
 const f=fixture("workers");let tree=f.render();f.find(tree,"Field","Profession").props.onChangeText("Temporary");
 tree=f.render("schedule");assert.equal(f.find(tree,"TabPanel").props.value,"schedule");assert.ok(f.find(tree,"SecondaryPanel"));f.runEffects();
 tree=f.render();assert.equal(f.find(tree,"Field","Profession").props.value,"Stylist");assert.equal(f.find(tree,"Button","Save changes").props.disabled,true);assert.equal(f.writes.length,0);
});

test("worker lifecycle confirmations name the action and Cancel closes without writing", async () => {
  for (const label of ["Remove worker", "Deactivate"]) {
    const f = fixture("workers");
    f.find(f.render(), "Button", label).props.onPress();
    const sheet = f.find(f.render(), "Sheet");
    assert.ok(sheet);
    assert.ok(f.find(sheet, "Button", label));
    assert.equal(f.writes.length, 0);
    f.find(sheet, "Button", "Cancel").props.onPress();
    await flush();
    assert.equal(f.find(f.render(), "Sheet"), undefined);
    assert.equal(f.writes.length, 0);
  }
});

test("team preflight ignores renewed avatar URLs and branch row order but detects actual changes", () => {
  const branches = [{branch_id:"one", is_primary:true}, {branch_id:"two", is_primary:false}];
  const original = {id:"worker", avatar_url:"photo?signature=old", branches, show_on_booking:true};
  const refreshed = {...original, avatar_url:"photo?signature=new", branches:[...branches].reverse()};
  assert.equal(profile.profileSnapshot(original), profile.profileSnapshot(refreshed));
  assert.notEqual(profile.profileSnapshot(original), profile.profileSnapshot({...refreshed, show_on_booking:false}));
  assert.notEqual(profile.profileSnapshot(original), profile.profileSnapshot({...refreshed, branches:[branches[0]]}));
});

test("reordering secondary branches on refetch leaves the same profile selection", () => {
  const rows = ["b","c","a"].map(id => ({branch_id:id,branch_name:id,is_primary:id==="c"}));
  assert.deepEqual(Array.from(profile.profileBranches(rows), row => row.id), ["c","a","b"]);
  assert.deepEqual(profile.profileBranches(rows), profile.profileBranches([...rows].reverse()));
});

test("promoting staff to owner submits organization-wide access without permission exceptions", async () => {
  const f = fixture("staff", [{branch_id:"primary", branch_name:"Primary", is_primary:true}]);
  f.prepare("owner").props.onPress();
  await flush();
  assert.equal(f.writes.length, 1);
  assert.equal(f.writes[0].body.role_id, "owner");
  assert.equal(f.writes[0].body.branch_ids.length, 0);
  assert.equal("permission_overrides" in f.writes[0].body, false);
});

test("worker can save a profile-only edit with no active branch assignments", async () => {
  const f = fixture("workers");
  f.person.branches = [];
  f.find(f.render(), "Field", "Profession").props.onChangeText("Teacher");
  f.find(f.render(), "Button", "Save changes").props.onPress();
  f.find(f.render(), "Button", "Confirm").props.onPress();
  await flush();
  assert.equal(f.writes.length, 1);
  assert.equal(f.writes[0].body.profession, "Teacher");
  assert.equal("branch_ids" in f.writes[0].body, false);
});

test("staff resend reports a saved invitation without blocking the next deliberate resend", async () => {
  const f=fixture();
  f.person.invite_status="DECLINED";
  f.person.latest_invite={id:"invite",last_sent_at:"2026-01-01"};
  f.setPostError({isAxiosError:true,response:{status:503,data:{code:"INVITE_EMAIL_UNCONFIRMED"}}});
  f.find(f.render(),"Button","Invite again").props.onPress();
  f.find(f.render(),"Button","Confirm").props.onPress();
  await flush();
  assert.equal(f.writes.length,1);
  assert.match(f.notices.at(-1),/invitation was saved/);
  assert.equal(f.find(f.render(),"Sheet"),undefined);
});
