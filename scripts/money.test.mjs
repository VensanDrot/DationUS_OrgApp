import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(new URL("../src/lib/money.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports },
);
test("money parsing rejects rounding, exponent and sign ambiguities", () => {
  for (const value of [
    "1e3",
    "-1",
    "+2",
    "0.001",
    "1,000.00",
    "Infinity",
    "",
    "1.2.3",
  ])
    assert.equal(exports.parseUsd(value), null, value);
  for (const [value, cents] of [
    ["0", 0],
    ["19.99", 1999],
    ["12,50", 1250],
    [" 0.05 ", 5],
  ])
    assert.equal(exports.parseUsd(value), cents);
});
