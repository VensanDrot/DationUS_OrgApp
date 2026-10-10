import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import ts from "typescript";

for (const history of [true, false])
  test(`page back respects the draft gate and ${history ? "returns through history" : "supports direct links"}`, () => {
    const exports = {},
      routes = [];
    let pending;
    const deps = {
      "react/jsx-runtime": { jsx: (type, props) => ({ type, props }) },
      "expo-router": {
        router: {
          canGoBack: () => history,
          back: () => routes.push("BACK"),
          replace: (href) => routes.push(href),
        },
      },
      "./ListControls": { BackButton: "BackButton" },
      "../lib/i18n": { useT: () => (value) => value },
      "../lib/unsavedChanges": {
        requestLeave: (action) => {
          pending = action;
        },
      },
    };
    vm.runInNewContext(
      ts.transpileModule(
        readFileSync("src/components/PageBackLink.tsx", "utf8"),
        {
          compilerOptions: {
            jsx: ts.JsxEmit.ReactJSX,
            module: ts.ModuleKind.CommonJS,
          },
        },
      ).outputText,
      {
        exports,
        require: (name) => {
          if (!(name in deps)) throw Error(name);
          return deps[name];
        },
      },
    );
    const link = exports.PageBackLink({ href: "/classes", label: "Classes" });
    assert.equal(link.props.label, "Classes");
    link.props.onPress();
    assert.deepEqual(routes, []);
    pending();
    assert.deepEqual(routes, [history ? "BACK" : "/classes"]);
  });
