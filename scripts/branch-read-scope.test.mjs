import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const jsx = (type, props) => ({ type, props });
function nodes(x) { return Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : []; }
function render(scope) { const org = { id: 'org', role: { name: 'MEMBER' }, branch_scope: scope, effective_permissions: ['VIEW_BRANCHES'] }, user = { id: 'user' }, queries = []; const deps = { react: {}, 'react/jsx-runtime': { jsx, jsxs: jsx }, axios: { isAxiosError: () => false }, '../lib/session': { useSession: f => f({ user }), errorText: e => e.message }, '../lib/organizations': { useOrganization: f => f({ organization: org }), permits: () => false }, '../lib/i18n': { useT: () => s => s }, '@tanstack/react-query': { useQuery: o => { queries.push(o); return o.queryKey.includes('branches') ? { data: { id: 'a', name: 'Previously visible private branch', org_policy_defaults: {} }, error: null } : { data: undefined }; } } }; const exports = {}; vm.runInNewContext(ts.transpileModule(readFileSync('src/components/BranchEditor.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, { exports, require: k => deps[k] ?? new Proxy({}, { get: (_, p) => p }) }); return { tree: nodes(exports.BranchEditor({ id: 'a' })), queries }; }
test('cached branch details are withheld immediately after losing that branch scope', () => { const f = render(['b']); assert.equal(f.tree.some(n => n.type?.name === 'Form'), false); assert.equal(f.queries.find(q => q.queryKey.includes('branches')).enabled, false); });
test('a still-readable branch keeps its editor and active read', () => { const f = render(['a']); assert.equal(f.tree.some(n => n.type?.name === 'Form'), true); assert.equal(f.queries.find(q => q.queryKey.includes('branches')).enabled, true); });
