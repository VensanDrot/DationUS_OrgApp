import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    { exports, require: (k) => deps[k] },
  );
  return exports;
}
const validation = load("src/lib/validationError.ts");
function fixture() {
  let cursor = 0;
  const hooks = [];
  const org = { id: "org" },
    user = { id: "user" },
    useSession = (f) => f({ user }),
    useOrganization = (f) => f({ organization: org });
  useSession.getState = () => ({ user });
  useOrganization.getState = () => ({ organization: org, mode: "management" });
  const { useWorkspaceAction } = load("src/hooks/useWorkspaceAction.ts", {
    "../lib/validationError": validation,
    react: {
      useState(v) {
        const n = cursor++;
        hooks[n] ??= { value: v };
        return [
          hooks[n].value,
          (v) => {
            hooks[n].value = v;
          },
        ];
      },
      useRef(v) {
        const n = cursor++;
        hooks[n] ??= { current: v };
        return hooks[n];
      },
    },
    "../lib/session": { api: {}, useSession, errorText: (e) => e.message },
    "../lib/organizations": { useOrganization, permits: () => true },
    "@tanstack/react-query": {
      useQueryClient: () => ({
        invalidateQueries: async () => {},
        refetchQueries: async () => {},
      }),
    },
    "./useUnsavedChanges": { useUnsavedChanges() {} },
  });
  return () => {
    cursor = 0;
    return useWorkspaceAction(["UPDATE_BOOKING"]);
  };
}
test("pre-request validation stays editable and a corrected form can save", async () => {
  const render = fixture();
  let requests = 0;
  await render().run(async () => {
    throw new validation.LocalValidationError("Invalid capacity");
  });
  assert.equal(render().uncertain, false);
  assert.equal(render().busy, false);
  assert.equal(render().error, "Invalid capacity");
  await render().run(async () => {
    requests++;
    return true;
  });
  assert.equal(requests, 1);
  assert.equal(render().error, "");
});
test("unknown/network and server errors still block replay even after refresh", async () => {
  for (const error of [
    new Error("network"),
    Object.assign(new Error("timeout"), { response: { status: 408 } }),
    Object.assign(new Error("server"), { response: { status: 500 } }),
  ]) {
    const render = fixture();
    await render().run(async () => {
      throw error;
    });
    assert.equal(render().uncertain, true);
    render().clearError();
    assert.equal(render().uncertain, true);
    assert.notEqual(render().error, "");
    await render().refresh();
    let repeated = false;
    await render().run(async () => {
      repeated = true;
    });
    assert.equal(repeated, false);
  }
});
test("backend validation remains correctable and concurrent submissions are single-flight", async () => {
  const render = fixture();
  await render().run(async () => {
    throw Object.assign(new Error("invalid"), { response: { status: 422 } });
  });
  assert.equal(render().uncertain, false);
  render().clearError();
  assert.equal(render().error, "");
  let requests = 0,
    release;
  const wait = new Promise((r) => (release = r)),
    h = render(),
    first = h.run(async () => {
      requests++;
      await wait;
      return true;
    });
  await h.run(async () => {
    requests++;
  });
  release();
  await first;
  assert.equal(requests, 1);
});
