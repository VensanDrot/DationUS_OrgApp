import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/branchPresentation.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports });
test("branch summaries group split shifts Monday first without changing source blocks", () => {
  const blocks = Object.freeze([
    Object.freeze({ day_of_week: 0, start: "10:00", end: "12:00" }),
    Object.freeze({ day_of_week: 1, start: "09:00", end: "12:00" }),
    Object.freeze({ day_of_week: 1, start: "13:00", end: "18:00" }),
  ]);
  assert.equal(exports.summarizeBranchSchedule(blocks, x => x), "Mon 09:00-12:00, 13:00-18:00 · Sun 10:00-12:00");
  assert.equal(exports.summarizeBranchSchedule(blocks, x => ({ Mon: "Lun", Sun: "Dom" })[x]), "Lun 09:00-12:00, 13:00-18:00 · Dom 10:00-12:00");
  assert.equal(exports.summarizeBranchSchedule([], x => x), "");
});
