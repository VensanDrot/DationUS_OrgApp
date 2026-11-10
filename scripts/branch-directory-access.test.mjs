import { paginatedQueryMock } from "./helpers/paginated-query-mock.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const jsx = (type, props) => ({ type, props });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : [];

test("branch directories explain denied access and hide cached rows after permission loss", () => {
  for (const section of ["workers", "services"]) {
    let allowed = true;
    const queries = [];
    const deps = {
      axios: {isAxiosError:e=>!!e?.isAxiosError},
      "react/jsx-runtime": { jsx, jsxs: jsx },
      react: { useState: value => [value, () => {}], useEffect() {} },
      "../lib/preferences": { usePreferences: fn => fn({ locale: "en" }) },
      "../lib/i18n": { useT: () => s => s },
      "../lib/organizations": { useOrganization: fn => fn({ organization: { id: "org", branch_scope: null } }), permits: (_org, permissions) => allowed && permissions.includes(section === "workers" ? "VIEW_WORKERS" : "VIEW_SERVICES") },
      "../design/theme": { fonts: {}, useTheme: () => ({ colors: {} }) },
      "@tanstack/react-query": { useQuery: options => { queries.push(options); return { data: { items: [{ id: "cached", name: "Cached service", currency: "USD", price_cents: 1000, duration_minutes: 30, user: { first_name: "Cached", last_name: "worker" }, schedule_blocks: [] }], total: 1 }, isPending: false }; } },
      "../lib/branchPresentation": { summarizeBranchSchedule: () => "Schedule" },
    };
    const exports = {};
    vm.runInNewContext(ts.transpileModule(readFileSync("src/components/BranchTools.tsx", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: key => key.endsWith('/usePaginatedQuery') ? paginatedQueryMock(deps) : (deps[key] ?? new Proxy({}, { get: (_, prop) => prop })) });
    const render = () => nodes(exports.BranchTools({ branch: { id: "branch", name: "Downtown" }, section }));
    assert.ok(render().some(n => n.type === "SearchBar"));
    assert.equal(queries.at(-1).enabled, true);
    allowed = false;
    const denied = render();
    assert.equal(queries.at(-1).enabled, false);
    assert.ok(denied.some(n => n.type === "Card" && n.props.title === "Access denied"));
    assert.ok(denied.some(n => n.type === "Muted" && n.props.children === "Your role does not have access to this page."));
    assert.equal(denied.some(n => ["SearchBar", "OptionPicker", "Pressable", "Pagination"].includes(n.type)), false);
  }
});
