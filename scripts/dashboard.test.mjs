import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(new URL("../src/lib/dashboard.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports },
);
test("dashboard rejects invalid, reversed and overlong custom ranges", () => {
  for (const [from, to] of [
    ["", "2026-10-03"],
    ["2026-02-30", "2026-03-04"],
    ["2026-10-04", "2026-10-03"],
    ["2025-01-01", "2026-01-02"],
  ])
    assert.equal(exports.validDashboardDates(from, to), false);
  assert.equal(exports.validDashboardDates("2026-10-03", "2026-10-03"), true);
  assert.equal(exports.validDashboardDates("2025-01-01", "2026-01-01"), true);
});
test("financial chart includes negative earnings and a stable zero baseline", () => {
  for (const values of [
    [],
    [0],
    [100],
    [100, -250],
    [-300, -10],
    [NaN, Infinity],
  ]) {
    const { min, max } = exports.chartDomain(values);
    assert.ok(Number.isFinite(min) && Number.isFinite(max) && max > min);
    for (const v of values.filter(Number.isFinite))
      assert.ok(v >= min && v <= max);
  }
});
test("service mix does not divide by zero and groups remaining bookings", () => {
  assert.equal(
    exports.serviceMix([
      { service_id: "zero", service_name: "Zero", booking_count: 0 },
    ]).total,
    0,
  );
  const { rows, total } = exports.serviceMix(
    Array.from({ length: 8 }, (_, i) => ({
      service_id: String(i),
      service_name: "Same name",
      booking_count: 10 - i,
    })),
  );
  assert.equal(rows.length, 6);
  assert.equal(total, 52);
  assert.equal(rows[5].value, 12);
  assert.equal(rows[5].other, true);
  assert.equal(new Set(rows.map((r) => r.id)).size, 6);
});
test("responsive grid fits small phones, split views, tablets and larger text", () => {
  for (const width of [280, 320, 390, 507, 744, 820, 1024, 1194, 1280])
    for (const scale of [1, 1.5, 2]) {
      const cols = exports.responsiveColumns(width, 260, 3, scale);
      assert.ok(cols >= 1 && cols <= 3);
      if (cols > 1) assert.ok((width - 12 * (cols - 1)) / cols >= 260 * scale);
    }
  assert.equal(exports.responsiveColumns(320), 1);
  assert.equal(exports.responsiveColumns(820), 3);
  assert.equal(exports.responsiveColumns(820, 260, 3, 2), 1);
});

test("chart touch coordinates stay inside the series and reject unavailable coordinates", () => {
  assert.equal(exports.chartPointIndex(undefined, 62, 300, 12), null);
  assert.equal(exports.chartPointIndex(NaN, 62, 300, 12), null);
  assert.equal(exports.chartPointIndex(200, 62, 300, 0), null);
  assert.equal(exports.chartPointIndex(-200, 62, 300, 12), 0);
  assert.equal(exports.chartPointIndex(999, 62, 300, 12), 11);
  assert.equal(exports.chartPointIndex(212, 62, 300, 12), 6);
  assert.equal(exports.chartPointIndex(212, 62, 300, 1), 0);
});
