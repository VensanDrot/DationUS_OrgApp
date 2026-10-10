import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(path, dependencies) {
  const exports = {};
  const code = ts.transpileModule(
    readFileSync(new URL("../" + path, import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText;
  vm.runInNewContext(code, { exports, require: (key) => dependencies[key] });
  return exports;
}
const orgs = load("src/lib/organizations.ts", {
  zustand: { create: () => () => {} },
});
const nav = load("src/navigation/workspace.ts", {
  "../lib/organizations": orgs,
});
const org = (permissions) => ({
  role: { name: "MANAGER" },
  effective_permissions: permissions,
  branch_scope: ["branch-a"],
});
const paths = (o) =>
  nav.visibleWorkspaceGroups(o).flatMap((g) => g.items.map((i) => i.path));
test("drawer and landing exclude inaccessible modules and require both earnings permissions", () => {
  assert.equal(nav.workspaceLanding(org([])), "/profile");
  assert.equal(nav.workspaceLanding(org(["VIEW_SERVICES"])), "/services");
  assert.equal(nav.workspaceLanding(org(["VIEW_BOOKINGS"])), "/dashboard");
  assert.equal(
    paths(org(["VIEW_BILLING"])).includes("/worker-earnings"),
    false,
  );
  assert.equal(
    paths(org(["VIEW_BOOKINGS"])).includes("/worker-earnings"),
    false,
  );
  assert.equal(
    paths(org(["VIEW_BILLING", "VIEW_BOOKINGS"])).includes("/worker-earnings"),
    true,
  );
  assert.equal(paths(org(["VIEW_SERVICES"])).includes("/customers"), false);
});
test("navigation entries use existing native routes and translated names", () => {
  for (const g of nav.workspaceGroups) {
    for (const item of g.items) {
      assert.ok(
        existsSync(
          new URL("../src/app" + item.path + ".tsx", import.meta.url),
        ) ||
          existsSync(
            new URL("../src/app" + item.path + "/index.tsx", import.meta.url),
          ),
        item.path,
      );
      for (const locale of ["en", "es", "ru"]) {
        const dict = JSON.parse(
          readFileSync(
            new URL("../src/locales/" + locale + ".json", import.meta.url),
            "utf8",
          ),
        );
        assert.ok(dict[item.label], item.label);
        assert.ok(dict[g.label], g.label);
      }
    }
  }
});
