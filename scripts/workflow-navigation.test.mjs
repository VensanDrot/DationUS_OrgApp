import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + file, import.meta.url), "utf8"),
      { compilerOptions: { module: ts.ModuleKind.CommonJS } },
    ).outputText,
    { exports, URL, require: (key) => deps[key] },
  );
  return exports;
}
const { actionDestination } = load("src/lib/actionDestination.ts");
test("attention destinations retain booking, enrollment and closure identity and reject external URLs", () => {
  assert.equal(actionDestination("/bookings/booking-1").params.id, "booking-1");
  assert.equal(
    actionDestination("/classes?tab=enrollments&enrollment=enrollment-1").params
      .id,
    "enrollment-1",
  );
  assert.equal(
    actionDestination("/day-closures?closure=closure-1").params.closure,
    "closure-1",
  );
  for (const href of [
    "https://evil.example",
    "//evil.example",
    "javascript:alert(1)",
    "/unknown",
  ])
    assert.equal(actionDestination(href), null);
});
const { setConnectedPermissionState } = load("src/lib/permissionGraph.ts");
test("role permission changes include prerequisites and remove transitive dependents", () => {
  const deps = {
    UPDATE_BOOKING: ["VIEW_BOOKINGS"],
    CANCEL_BOOKING: ["UPDATE_BOOKING"],
  };
  const enabled = setConnectedPermissionState([], "CANCEL_BOOKING", true, deps);
  assert.deepEqual([...enabled].sort(), [
    "CANCEL_BOOKING",
    "UPDATE_BOOKING",
    "VIEW_BOOKINGS",
  ]);
  assert.equal(
    setConnectedPermissionState(enabled, "VIEW_BOOKINGS", false, deps).size,
    0,
  );
});
const orgs = load("src/lib/organizations.ts", {
  zustand: { create: () => () => {} },
});
const nav = load("src/navigation/workspace.ts", {
  "../lib/organizations": orgs,
});
const paths = (permissions, branch_scope = null) =>
  nav
    .visibleWorkspaceGroups({
      role: { name: "MANAGER" },
      effective_permissions: permissions,
      branch_scope,
    })
    .flatMap((g) => g.items.map((i) => i.path));
test("new native pages retain all-of and organization-wide permission restrictions", () => {
  assert.equal(paths(["VIEW_BILLING"]).includes("/recovery-report"), false);
  assert.equal(
    paths(["VIEW_BILLING", "VIEW_BOOKINGS"]).includes("/recovery-report"),
    true,
  );
  assert.equal(
    paths(["VIEW_CUSTOMERS"]).includes("/customer-follow-up"),
    false,
  );
  assert.equal(
    paths(["VIEW_CUSTOMERS", "VIEW_BOOKINGS"]).includes("/customer-follow-up"),
    true,
  );
  assert.equal(
    paths(["MANAGE_INTAKE"], ["branch-a"]).includes("/intake-forms"),
    false,
  );
  assert.equal(paths(["MANAGE_INTAKE"]).includes("/intake-forms"), true);
  assert.equal(paths(["VIEW_ROLES"]).includes("/team/roles"), true);
});

test("malformed or backslash action URLs are refused without crashing navigation", () => {
  for (const href of [
    "/\\[invalid/bookings/a",
    "/\\evil.example/bookings/a",
    "/classes?enrollment=a\n",
    "/\t/evil.example",
  ]) {
    assert.equal(actionDestination(href), null);
  }
});

test("real translator covers every staff-notification and attention-inbox URL shape", () => {
  const token = "a".repeat(32);
  const cases = [
    ["/team", "/team"],
    [`/invite/${token}`, { pathname: "/invite/[token]", params: { token } }],
    [
      `/customer-invite/${token}`,
      { pathname: "/customer-invite/[token]", params: { token } },
    ],
    [
      "/day-closures?closure=closure-1",
      { pathname: "/day-closures", params: { closure: "closure-1" } },
    ],
    [
      "/bookings/booking-1",
      { pathname: "/booking/[id]", params: { id: "booking-1" } },
    ],
    [
      "/classes?tab=enrollments&enrollment=enrollment-1",
      { pathname: "/enrollment/[id]", params: { id: "enrollment-1" } },
    ],
    [
      "/customers/customer-1",
      {
        pathname: "/record/[kind]/[id]",
        params: { kind: "customers", id: "customer-1" },
      },
    ],
    ["/waitlist", "/waitlist"],
  ];
  for (const [url, expected] of cases)
    assert.equal(
      JSON.stringify(actionDestination(url)),
      JSON.stringify(expected),
      url,
    );
  for (const url of [
    "/customer-invite/short",
    "/invite/short",
    "//evil.example/team",
    "https://evil.example/team",
    "/team/member-1",
  ])
    assert.equal(actionDestination(url), null, url);
});
