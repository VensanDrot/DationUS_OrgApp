import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(
      new URL("../src/lib/bookingListFilters.ts", import.meta.url),
      "utf8",
    ),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports },
);
const plain = (value) => JSON.parse(JSON.stringify(value));
test("booking list and CSV filter scope includes service, multiple statuses and branch-local dates", () => {
  assert.deepEqual(
    plain(
      exports.bookingListFilters({
        branch: "branch",
        worker: "worker",
        service: "service",
        from: "2026-10-01",
        to: "2026-10-09",
        search: "  Smith  ",
        statuses: "CONFIRMED,COMPLETED,CONFIRMED",
      }),
    ),
    {
      branch_id: "branch",
      worker_id: "worker",
      service_id: "service",
      date_from: "2026-10-01",
      date_to: "2026-10-09",
      customer_search: "Smith",
      statuses: "CONFIRMED,COMPLETED",
    },
  );
});
test("clearing list filters omits every constraint instead of inheriting calendar filters", () => {
  assert.deepEqual(
    plain(
      exports.bookingListFilters({
        branch: "ALL",
        worker: "ALL",
        service: "ALL",
        from: "",
        to: "",
        search: " ",
        statuses: "",
      }),
    ),
    {},
  );
});
test("status query values are validated and deduplicated", () => {
  assert.deepEqual(
    plain(
      exports.selectedBookingStatuses("NO_SHOW,ALL,bogus,NO_SHOW,CANCELLED"),
    ),
    ["NO_SHOW", "CANCELLED"],
  );
});
