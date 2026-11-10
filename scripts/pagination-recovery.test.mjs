import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const jsx = (type, props) => ({ type, props });
const walk = tree => !tree || typeof tree !== "object" ? [] : Array.isArray(tree) ? tree.flatMap(walk) : [tree, ...walk(tree.props?.children)];
const translate = (value, params = {}) => value.replace(/\{\{(\w+)\}\}/g, (_, key) => params[key]);
const dependencies = {
  react: { useState: value => [value, () => {}], useEffect: () => {} },
  "react/jsx-runtime": { jsx, jsxs: jsx },
  "react-native": { View: "View", Pressable: "button", TextInput: "input", useWindowDimensions: () => ({ width: 390, fontScale: 1 }) },
};
const exports = {};
runInNewContext(ts.transpileModule(readFileSync(new URL("../src/components/DetailedPagination.tsx", import.meta.url), "utf8"), {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
}).outputText, { exports, require: key => dependencies[key] || new Proxy({
  useI18n: () => ({ t: translate }), useT: () => translate, useTheme: () => ({ colors: {} }),
  fonts: {}, cn: () => "", paginationWindow: () => [1], pageFromInput: () => 1,
}, { get: (object, key) => object[key] || String(key) }) });
const render = props => (exports.DetailedPagination || exports.Pagination)(props);

for (const total of [0, 20]) {
  test(`pagination can recover when page 3 shrinks to one page (total ${total})`, () => {
    for (const label of ["First page", "Previous page"]) {
      const calls = [];
      const tree = render({ page: 3, pageSize: 25, total, onChange: page => calls.push(page) });
      const button = walk(tree).find(node => (node.props?.["aria-label"] || node.props?.accessibilityLabel) === label);
      assert.ok(button, `${label} must remain visible`);
      assert.equal(Boolean(button.props.disabled), false);
      (button.props.onClick || button.props.onPress)();
      assert.deepEqual(calls, [1]);
    }
  });
}
test("stale-page recovery cannot navigate while loading", () => {
  const calls = [];
  const tree = render({ page: 3, pageSize: 25, total: 20, busy: true, onChange: page => calls.push(page) });
  const first = walk(tree).find(node => (node.props?.["aria-label"] || node.props?.accessibilityLabel) === "First page");
  assert.equal(first.props.disabled, true);
  (first.props.onClick || first.props.onPress)();
  assert.deepEqual(calls, []);
});


test('merged directory summary reports actual visible people and preserves next-page navigation',()=>{
 const calls=[];const tree=walk(render({page:1,pageSize:20,total:23,busy:false,summaryText:'People on this page: 21',onChange:p=>calls.push(p)}));
 assert.ok(tree.some(n=>n.props?.children==='People on this page: 21'));
 assert.equal(tree.some(n=>typeof n.props?.children==='string'&&n.props.children.startsWith('Showing ')),false);
 tree.find(n=>n.props?.accessibilityLabel==='Next page').props.onPress();assert.deepEqual(calls,[2]);
});

test('compact pagination exposes a spoken page count instead of a slash-only label',()=>{
 const tree=render({page:2,pageSize:25,total:100,onChange(){},busy:false});assert.ok(walk(tree).some(n=>n.props?.accessibilityLabel==='Page 2 of 4'));
});
