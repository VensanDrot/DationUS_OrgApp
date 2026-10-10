import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { create } from "zustand";
function load(path, deps) {
  const exports = {};
  const code = ts.transpileModule(
    readFileSync(new URL("../" + path, import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText;
  vm.runInNewContext(code, {
    exports,
    require: (key) => deps[key],
    Intl,
    Date,
  });
  return exports;
}
const { useOrganization } = load("src/lib/organizations.ts", {
  zustand: { create },
});
const management = {
  id: "org-a",
  company_name: "A",
  role: { name: "MANAGER" },
  effective_permissions: ["VIEW_BOOKINGS"],
  branch_scope: ["branch-a"],
};
const worker = {
  id: "org-a",
  worker_id: "worker-a",
  company_name: "A",
  permissions: [],
  branches: [],
};
test("worker-only access does not fabricate management membership", () => {
  const s = useOrganization.getState();
  s.select(null);
  s.setAccess([], [worker]);
  s.selectWorker(worker);
  assert.equal(useOrganization.getState().mode, "worker");
  assert.equal(useOrganization.getState().organization, null);
  assert.equal(
    useOrganization.getState().workerOrganization.worker_id,
    "worker-a",
  );
});
test("switching modes preserves each scope; logout clears both access lists and selections", () => {
  const s = useOrganization.getState();
  s.setAccess([management], [worker]);
  s.select(management);
  s.selectWorker(worker);
  assert.equal(
    useOrganization.getState().organization.branch_scope[0],
    "branch-a",
  );
  s.select(management);
  assert.equal(useOrganization.getState().mode, "management");
  s.select(null);
  for (const key of ["organization", "workerOrganization"])
    assert.equal(useOrganization.getState()[key], null);
  for (const key of ["organizations", "workerOrganizations"])
    assert.equal(useOrganization.getState()[key].length, 0);
});
test("refreshed access removes revoked worker selection and refreshes management permissions", () => {
  const s = useOrganization.getState();
  s.setAccess([management], [worker]);
  s.select(management);
  s.selectWorker(worker);
  s.setAccess([{ ...management, effective_permissions: [] }], []);
  assert.equal(useOrganization.getState().workerOrganization, null);
  assert.equal(
    useOrganization.getState().organization.effective_permissions.length,
    0,
  );
  s.select(null);
});
test("worker appointments fetch every page through worker-scoped API and preserve cancellation signal", async () => {
  const calls = [];
  const signal = {};
  const { fetchWorkerBookings } = load("src/lib/workerBookings.ts", {
    "./session": {
      api: {
        get: async (path, options) => {
          calls.push({ path, options });
          return {
            data:
              options.params.page === 1
                ? { items: [{ id: "one" }], has_more: true }
                : { items: [{ id: "one" }, { id: "two" }], has_more: false },
          };
        },
      },
    },
  });
  const rows = await fetchWorkerBookings(
    "org-a",
    { date: "2026-10-03" },
    signal,
  );
  assert.deepEqual(
    Array.from(rows, (x) => x.id),
    ["one", "two"],
  );
  assert.equal(calls.length, 2);
  for (const [i, c] of calls.entries()) {
    assert.equal(c.path, "/worker/org-a/bookings");
    assert.equal(c.options.signal, signal);
    assert.equal(c.options.params.page, i + 1);
    assert.equal(c.options.params.date, "2026-10-03");
  }
});
test("workspace entry skips chooser, preserves current scope, and supports worker-only access", () => {
  const s = useOrganization.getState();
  s.select(null);
  s.setAccess([management, { ...management, id: "org-b" }], [worker]);
  s.openAvailable();
  assert.equal(useOrganization.getState().organization.id, "org-a");
  s.select({ ...management, id: "org-b" });
  s.openAvailable();
  assert.equal(useOrganization.getState().organization.id, "org-b");
  s.selectWorker(worker);
  s.openAvailable();
  assert.equal(useOrganization.getState().mode, "worker");
  s.select(null);
  s.setAccess([], [worker]);
  s.openAvailable();
  assert.equal(useOrganization.getState().organization, null);
  assert.equal(
    useOrganization.getState().workerOrganization.worker_id,
    "worker-a",
  );
  s.setAccess([], []);
  s.openAvailable();
  assert.equal(useOrganization.getState().organization, null);
  assert.equal(useOrganization.getState().workerOrganization, null);
  s.select(null);
});
