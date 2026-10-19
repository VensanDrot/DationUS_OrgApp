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
function fixture({ failure = false } = {}) {
  let cursor = 0,
    closed = 0,
    reads = 0,
    refreshes = 0;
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
    react: {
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
  const render = () => {
    cursor = 0;
    return DirectoryActions({
      kind: "services",
      target: { id: "service-a", name: "Haircut", is_active: true },
      onClose: () => closed++,
      refresh: async () => {
        refreshes++;
      },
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
