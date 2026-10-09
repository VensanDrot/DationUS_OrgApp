import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import vm from "node:vm";
function load(path) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(
        new URL("../src/lib/" + path + ".ts", import.meta.url),
        "utf8",
      ),
      { compilerOptions: { module: ts.ModuleKind.CommonJS } },
    ).outputText,
    { exports, require: () => load("money") },
  );
  return exports;
}
const {
  initialManualPayment: d,
  manualPaymentPreview: preview,
  isManualPaymentBody: valid,
  paymentRecordRejected: rejected,
} = load("manualPayment");
const { cashCollection } = load("cashCollection");
test("manual card fees are separate from the amount applied to the booking", () => {
  const p = preview(
    {
      ...d,
      method: "CARD",
      amount: "110",
      tip: "10",
      feeMode: "RATE",
      percentage: "2.9",
      fixedFee: "0.30",
    },
    10000,
    true,
    false,
  );
  assert.equal(p.error, null);
  assert.equal(p.amount - p.tip, 10000);
  assert.equal(p.fee, 349);
  assert.equal(p.fields.processing_fee_percentage_bps, 290);
});
test("cash strips hidden external fees and unknown fees are not recorded as zero", () => {
  const p = preview(
    { ...d, amount: "25", feeMode: "EXACT", exactFee: "99" },
    2500,
    false,
    false,
  );
  assert.equal(p.error, null);
  assert.equal(p.fee, 0);
  assert.equal(Object.keys(p.fields).length, 0);
  const unknown = preview(
    { ...d, method: "OTHER", amount: "25" },
    2500,
    false,
    false,
  );
  assert.equal(unknown.fee, null);
  assert.equal(Object.keys(unknown.fields).length, 0);
  const none = preview(
    { ...d, method: "OTHER", amount: "25", feeMode: "NONE" },
    2500,
    false,
    false,
  );
  assert.equal(none.fields.processing_fee_cents, 0);
});
test("manual amounts reject overcollection, invalid tips, excessive fees and missing refund reasons", () => {
  for (const patch of [
    { amount: "11" },
    { amount: "5", tip: "6" },
    { amount: "5", method: "CARD", feeMode: "EXACT", exactFee: "6" },
    { amount: "5", method: "CARD", feeMode: "RATE", percentage: "100.01" },
    { amount: "2e2" },
  ])
    assert.ok(preview({ ...d, ...patch }, 1000, true, false).error);
  assert.ok(preview({ ...d, amount: "5" }, 1000, false, true).error);
  assert.equal(
    preview(
      { ...d, amount: "5", note: "Correct mistaken refund" },
      1000,
      false,
      true,
    ).error,
    null,
  );
});
test("cancellation and no-show fee collection never accepts a hidden tip", () => {
  for (const status of ["CANCELLED", "NO_SHOW"]) {
    const c = cashCollection(
      {
        status,
        tips_allowed_snapshot: true,
        cancellation_fee_cents: 1000,
        cancellation_fee_waived: false,
      },
      { cancellation_fee_summary: { paidCents: 0 } },
    );
    assert.equal(c.tipsAllowed, false);
    assert.equal(
      preview(
        { ...d, amount: "10", tip: "5" },
        c.remaining,
        c.tipsAllowed,
        false,
      ).tip,
      0,
    );
  }
});
test("server operation recovery preserves external fee fields and rejects corrupt local data", () => {
  const original = {
    amount_cents: 11000,
    tip_cents: 1000,
    method: "CARD",
    allocation: "SERVICE",
    idempotency_key: "cb14a3c6-a3b8-42ed-a847-089dfd65a2ff",
    note: null,
    processing_fee_percentage_bps: 290,
    processing_fee_fixed_cents: 30,
    processing_fee_cents: null,
  };
  assert.equal(valid(original), true);
  assert.equal(valid({ ...original, idempotency_key: "oops" }), false);
  assert.equal(valid({ ...original, allocation: "CANCELLATION_FEE" }), false);
  assert.equal(valid({ ...original, tip_cents: 12000 }), false);
});
test("only explicit payment-record rejection codes release a retry key", () => {
  assert.equal(
    rejected({
      response: { status: 409, data: { code: "ACTIVE_PAYMENT_REQUEST" } },
    }),
    true,
  );
  for (const e of [
    {},
    { response: { status: 503, data: { code: "ACTIVE_PAYMENT_REQUEST" } } },
    { response: { status: 408 } },
    { response: { status: 401 } },
    { response: { status: 409, data: { code: "IDEMPOTENCY_KEY_REUSED" } } },
  ])
    assert.equal(rejected(e), false);
});
