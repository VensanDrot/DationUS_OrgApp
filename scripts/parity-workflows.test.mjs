import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../src/lib/" + file, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    { exports },
  );
  return exports;
}
const { reportCsv } = load("reportCsv.ts"),
  { packRefundCents } = load("enrollmentMoney.ts"),
  { scheduleRanges } = load("workerScheduleRanges.ts"),
  { weeklyPatternOccurrences } = load("classSchedule.ts");
test("CSV protects spreadsheet formulas while preserving names and numeric losses", () => {
  const csv = reportCsv([
    [
      ' =HYPERLINK("x")',
      "\u00a0＝SUM(1)",
      "\u3000＋SUM(1)",
      "-5",
      -5,
      'line\n"two"',
    ],
  ]);
  assert.equal(
    csv,
    '"\' =HYPERLINK(""x"")","\'\u00a0＝SUM(1)","\'\u3000＋SUM(1)","\'-5","-5","line\n""two"""',
  );
});
test("visit-pack refunds cumulatively return exactly the price, including rounding remainder", () => {
  const allocations = Array.from({ length: 3 }, (_, i) =>
    packRefundCents(100, 3, i, 1),
  );
  assert.deepEqual(allocations, [33, 33, 34]);
  assert.equal(packRefundCents(100, 3, 1, 2), 67);
  assert.equal(
    packRefundCents(Number.MAX_SAFE_INTEGER, 3, 2, 1),
    3002399751580331,
  );
  for (const n of [NaN, Infinity, 0, -1, 1.5, 4])
    assert.equal(packRefundCents(100, 3, 0, n), null);
});
test("weekly patterns retain branch wall-clock times through DST and sort multiple slots", () => {
  const rows = weeklyPatternOccurrences("2026-10-25", 3, [
    { id: "thu", weekday: 4, time: "17:30" },
    { id: "mon", weekday: 1, time: "09:00" },
  ]);
  assert.equal(
    JSON.stringify(rows.map((r) => r.starts_at)),
    JSON.stringify([
      "2026-10-26T09:00",
      "2026-10-29T17:30",
      "2026-11-02T09:00",
      "2026-11-05T17:30",
      "2026-11-09T09:00",
      "2026-11-12T17:30",
    ]),
  );
});
const block = (branch, start, end, extra = {}) => ({
  id: branch + start,
  branch_id: branch,
  day_of_week: 1,
  start,
  end,
  effective_from: null,
  effective_to: null,
  ...extra,
});
const exception = (branch, type, extra = {}) => ({
  id: branch ?? "global",
  branch_id: branch,
  type,
  start_date: "2026-10-05",
  end_date: "2026-10-05",
  recurrence: "NONE",
  start: null,
  end: null,
  ...extra,
});
const ranges = (s) =>
  JSON.parse(JSON.stringify(scheduleRanges(s, "2026-10-05")));
test("worker schedule merges split shifts across branches without marking breaks as working", () => {
  assert.deepEqual(
    ranges({
      blocks: [
        block("a", "09:00", "12:00"),
        block("a", "14:00", "17:00"),
        block("b", "11:00", "13:00"),
      ],
      exceptions: [],
    }),
    [
      { start: 540, end: 780 },
      { start: 840, end: 1020 },
    ],
  );
});
test("global time off takes precedence; branch time off preserves other branch hours", () => {
  const blocks = [block("a", "09:00", "12:00"), block("b", "14:00", "17:00")];
  assert.deepEqual(
    ranges({ blocks, exceptions: [exception(null, "OFF")] }),
    [],
  );
  assert.deepEqual(ranges({ blocks, exceptions: [exception("a", "OFF")] }), [
    { start: 840, end: 1020 },
  ]);
});
test("schedule shading respects effective dates, custom hours, and yearly cross-year absence", () => {
  assert.deepEqual(
    ranges({
      blocks: [block("a", "09:00", "17:00", { effective_from: "2026-10-06" })],
      exceptions: [],
    }),
    [],
  );
  assert.deepEqual(
    ranges({
      blocks: [],
      exceptions: [
        exception(null, "CUSTOM_HOURS", { start: "12:00", end: "15:00" }),
      ],
    }),
    [{ start: 720, end: 900 }],
  );
  assert.equal(
    scheduleRanges(
      {
        blocks: [{ ...block("a", "09:00", "17:00"), day_of_week: 5 }],
        exceptions: [
          exception(null, "OFF", {
            start_date: "2025-12-20",
            end_date: "2026-01-10",
            recurrence: "YEARLY",
          }),
        ],
      },
      "2027-01-01",
    ).length,
    0,
  );
});

const { serviceEventPresentation, serviceEventReason } = load("serviceHistory.ts");
test("service audit resolves branch and worker names and formats override money", () => {
  const row = {
    action: "UPDATED",
    changes: {
      change: "ADDON_WORKER_SETTING_CHANGED",
      worker_id: "w",
      before: { price_override_cents: 1000 },
      after: { price_override_cents: 1250 },
    },
    references: {
      workers: [{ id: "w", first_name: "Alex", last_name: "Smith" }],
    },
  };
  const result = serviceEventPresentation(row, "USD");
  assert.equal(result.scope[0], "Alex Smith");
  assert.equal(result.lines[0].from, "$10.00");
  assert.equal(result.lines[0].to, "$12.50");
});
test("removed add-on override clearly restores inherited terms without raw JSON", () => {
  const result = serviceEventPresentation(
    {
      action: "UPDATED",
      changes: {
        change: "ADDON_BRANCH_SETTING_CHANGED",
        before: { is_available: false },
        after: {},
      },
      references: {},
    },
    "USD",
  );
  assert.equal(result.lines[0].value, "Restored inherited defaults");
});

test("service history displays legacy nested reasons without coercing malformed data", () => {
 assert.equal(serviceEventReason({reason:null,changes:{reason:"Legacy removal reason"}}),"Legacy removal reason");
 assert.equal(serviceEventReason({reason:"New reason",changes:{reason:"Old"}}),"New reason");
 for(const changes of [null,[],{reason:{text:"invalid"}},{reason:5}]) assert.equal(serviceEventReason({reason:null,changes}),"");
});
