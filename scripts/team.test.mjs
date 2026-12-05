import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(new URL("../src/lib/team/model.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports },
);
const { mergeTeam, needsBranch, assignableRoles } = exports;
test("team merges staff and worker access by user identity, not matching names", () => {
  const alice = { id: "a", first_name: "Alex", last_name: "Morgan" };
  const rows = mergeTeam(
    [{ id: "staff", user: alice, avatar_url: "staff-avatar" }],
    [
      { id: "worker", user: alice, avatar_url: null },
      { id: "different-worker", user: { ...alice, id: "b" }, avatar_url: null },
    ],
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].staff.id, "staff");
  assert.equal(rows[0].worker.id, "worker");
  assert.equal(rows[0].avatar_url, "staff-avatar");
  assert.equal(rows[1].staff, null);
});
test("branch selection matches backend STAFF and BRANCH_MANAGER rules and scoped custom roles", () => {
  for (const role of ["STAFF", "ORG_STAFF", "BRANCH_MANAGER"])
    assert.equal(needsBranch(role, null), true);
  assert.equal(needsBranch("CUSTOM", null), false);
  assert.equal(needsBranch("CUSTOM", ["a"]), true);
  assert.equal(needsBranch("CUSTOM", []), true);
});
test("staff role choices cannot grant permissions the actor lacks or offer retired roles", () => {
  const roles = [
    {
      id: "view",
      name: "STAFF",
      is_active: true,
      permissions: ["VIEW_WORKERS"],
    },
    {
      id: "write",
      name: "MANAGER",
      is_active: true,
      permissions: ["UPDATE_WORKER"],
    },
    { id: "owner", name: "ORG_OWNER", is_active: true, permissions: [] },
    { id: "old", name: "OLD", is_active: false, permissions: [] },
  ];
  const org = {
    role: { name: "MANAGER" },
    effective_permissions: ["VIEW_WORKERS", "ASSIGN_ROLE"],
    branch_scope: null,
  };
  assert.equal(
    assignableRoles(roles, org)
      .map((r) => r.id)
      .join(","),
    "view",
  );
  assert.deepEqual([...assignableRoles(roles, {...org,effective_permissions:["VIEW_WORKERS"]})], []);
  assert.equal(assignableRoles(roles,{...org,role:{name:"ORG_OWNER"},branch_scope:["A"]}).some(r=>r.id==="owner"),false);
  assert.equal(
    assignableRoles(roles, { ...org, role: { name: "ORG_OWNER" } }).length,
    2,
  );
});
