import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const tokens = JSON.parse(readFileSync("src/design/tokens.json", "utf8"));
const jsx = (type, props) => ({ type, props });
const nodes = value => Array.isArray(value) ? value.flatMap(nodes) : value?.props ? [value, ...nodes(value.props.children)] : [];
function render(action, mode) {
  const exports = {};
  const deps = {
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "./ui": { Button: "Button", Card: "Card", Label: "Label", Muted: "Muted" },
    "../lib/i18n": { useT: () => key => `translated:${key}` },
    "../design/theme": { useTheme: () => ({ colors: tokens[mode] }) },
  };
  vm.runInNewContext(ts.transpileModule(readFileSync("src/components/ActionFeedback.tsx", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports, require: key => { assert.ok(key in deps, key); return deps[key]; } });
  return nodes(exports.ActionFeedback({ action }));
}
for (const mode of ["light", "dark"]) {
  test(`action errors use semantic ${mode} danger styling and preserve the alert message`, () => {
    const message = "Provide at least one email or phone number.";
    const tree = render({ error: message, uncertain: false, busy: false, refresh: async () => {} }, mode);
    const card = tree.find(node => node.type === "Card"), alert = tree.find(node => node.type === "Label");
    assert.equal(card.props.style.backgroundColor, tokens[mode]["danger-subtle"]);
    assert.equal(card.props.style.borderColor, tokens[mode].danger);
    assert.equal(alert.props.style.color, tokens[mode].danger);
    assert.equal(alert.props.accessibilityRole, "alert");
    assert.equal(alert.props.children, message);
    assert.equal(tree.some(node => node.type === "Button"), false);
  });
}
test("cleared errors remove the alert; uncertain recovery keeps translated guidance and refresh", () => {
  let refreshed = 0;
  const tree = render({ error: "", uncertain: true, busy: true, refresh: async () => { refreshed++; } }, "dark");
  assert.equal(tree.some(node => node.type === "Card" || node.type === "Label"), false);
  assert.match(tree.find(node => node.type === "Muted").props.children, /^translated:/);
  const button = tree.find(node => node.type === "Button");
  assert.equal(button.props.label, "translated:Refresh");
  assert.equal(button.props.loading, true);
  button.props.onPress(); assert.equal(refreshed, 1);
});
