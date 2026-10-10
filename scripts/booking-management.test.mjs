import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + file, import.meta.url), "utf8"),
      { compilerOptions: { module: ts.ModuleKind.CommonJS } },
    ).outputText,
    { exports },
  );
  return exports;
}
const {
  managementBookingActions: actions,
  bookingStatusPayload: payload,
  unconfirmedBookingWrite: uncertain,
} = load("src/lib/bookingManagement.ts");
const { managementPaymentLink: links } = load(
  "src/lib/managementPaymentLink.ts",
);
const booking = {
  status: "CONFIRMED",
  starts_at: "2026-10-04T12:00:00Z",
  class_session_id: null,
  cancellation_fee_cents: 2000,
  cancellation_fee_waived: false,
  tips_allowed_snapshot: true,
  payment_status: "UNPAID",
};
const at = Date.parse(booking.starts_at);
test("booking permissions independently control status/reschedule versus cancellation", () => {
  assert.equal(actions(booking, false, false, at).length, 0);
  assert.equal(actions(booking, false, true, at).join(","), "CANCEL");
  assert.equal(
    actions(booking, true, false, at).join(","),
    "START,NO_SHOW,RESCHEDULE",
  );
});
test("no-show is available only once the visit starts; terminal bookings cannot be cancelled", () => {
  assert.equal(actions(booking, true, true, at - 1).includes("NO_SHOW"), false);
  assert.equal(actions(booking, true, true, at).includes("NO_SHOW"), true);
  for (const status of ["CANCELLED", "COMPLETED"])
    assert.equal(actions({ ...booking, status }, true, true, at).length, 0);
  assert.equal(
    actions({ ...booking, status: "NO_SHOW" }, true, true, at).join(","),
    "ARRIVED",
  );
  assert.equal(
    actions({ ...booking, status: "IN_PROGRESS" }, true, true, at).join(","),
    "COMPLETE,UNDO,CANCEL",
  );
  assert.equal(
    actions({ ...booking, status: "PENDING" }, true, true, at).join(","),
    "CONFIRM,RESCHEDULE,CANCEL",
  );
});
test("class reservations never use appointment rescheduling", () => {
  assert.equal(
    actions({ ...booking, class_session_id: "class" }, true, true, at).includes(
      "RESCHEDULE",
    ),
    false,
  );
});
test("waiving no-show, undoing a start, and restoring arrival require audit reasons", () => {
  for (const action of ["UNDO", "ARRIVED"])
    assert.throws(() => payload(action, "  "), /reason/);
  assert.throws(() => payload("NO_SHOW", " ", true), /reason/);
  assert.equal(payload("NO_SHOW", "  Courtesy  ", true).reason, "Courtesy");
  assert.equal(
    payload("NO_SHOW", "  Courtesy  ", true).no_show_fee_action,
    "WAIVE",
  );
  assert.equal(payload("NO_SHOW", "", false).no_show_fee_action, "APPLY");
  assert.equal(payload("START", "").status, "IN_PROGRESS");
  assert.equal("no_show_fee_action" in payload("COMPLETE", ""), false);
});
test("unknown and server-error outcomes require verification before another write", () => {
  for (const status of [undefined, 408, 500, 503])
    assert.equal(uncertain(status), true);
  for (const status of [400, 403, 409, 422])
    assert.equal(uncertain(status), false);
});
const ledger = {
  summary: { paidCents: 1000, paymentStatus: "PARTIALLY_PAID" },
  cancellation_fee_summary: { paidCents: 500, paymentStatus: "PARTIALLY_PAID" },
};
test("checkout requires loaded requests and balances and uses the server pre-tax balance", () => {
  assert.equal(
    links(booking, undefined, ledger, { remaining_subtotal_cents: 8000 })
      .collectible,
    false,
  );
  assert.equal(links(booking, []).remaining, null);
  assert.equal(links(booking, [], ledger).collectible, false);
  const state = links(booking, [], ledger, { remaining_subtotal_cents: 8000 });
  assert.equal(state.remaining, 8000);
  assert.equal(state.collectible, true);
});
test("active links across allocations prevent new checkout, including processing ones", () => {
  for (const status of ["OPEN", "PROCESSING"]) {
    const active = { id: "link", status, allocation: "CANCELLATION_FEE" };
    const state = links(booking, [active], ledger, {
      remaining_subtotal_cents: 8000,
    });
    assert.equal(state.active, active);
    assert.equal(state.collectible, false);
  }
});
test("refunded service and fee balances cannot be collected again online", () => {
  assert.equal(
    links({ ...booking, payment_status: "REFUNDED" }, [], ledger, {
      remaining_subtotal_cents: 8000,
    }).collectible,
    false,
  );
  assert.equal(
    links(
      booking,
      [],
      { ...ledger, summary: { paymentStatus: "REFUNDED" } },
      { remaining_subtotal_cents: 8000 },
    ).collectible,
    false,
  );
  assert.equal(
    links({ ...booking, status: "CANCELLED" }, [], {
      ...ledger,
      cancellation_fee_summary: { paidCents: 0, paymentStatus: "REFUNDED" },
    }).collectible,
    false,
  );
});
test("cancelled bookings collect only outstanding unwaived policy fees, with no tips", () => {
  const state = links({ ...booking, status: "CANCELLED" }, [], ledger);
  assert.equal(state.remaining, 1500);
  assert.equal(state.collectible, true);
  assert.equal(state.tipsAllowed, false);
  assert.equal(state.allocation, "CANCELLATION_FEE");
  assert.equal(
    links(
      { ...booking, status: "NO_SHOW", cancellation_fee_waived: true },
      [],
      ledger,
    ).collectible,
    false,
  );
  assert.equal(
    links(
      { ...booking, status: "NO_SHOW", cancellation_fee_cents: 100 },
      [],
      ledger,
    ).collectible,
    false,
  );
});
