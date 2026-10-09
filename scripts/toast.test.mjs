import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { create } from "zustand";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(new URL("../src/lib/toast.ts", import.meta.url), "utf8"),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    },
  ).outputText,
  { exports, require: () => ({ create }), Date },
);
const { useToast, showSuccess } = exports;
test("a late dismissal cannot erase the next confirmation; notices retain their workspace", () => {
  showSuccess("Changes saved", "org-a");
  const first = useToast.getState().notice;
  showSuccess("Payment recorded.", "org-b");
  const second = useToast.getState().notice;
  assert.notEqual(first.id, second.id);
  assert.equal(second.organizationId, "org-b");
  useToast.getState().dismiss(first.id);
  assert.equal(useToast.getState().notice.id, second.id);
  useToast.getState().dismiss(second.id);
  assert.equal(useToast.getState().notice, null);
});
test("sign-out clearing removes the last confirmation", () => {
  showSuccess("Changes saved", "org-a");
  useToast.getState().dismiss();
  assert.equal(useToast.getState().notice, null);
});
