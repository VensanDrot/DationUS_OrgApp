import { parseUsd } from "./money";
export type ManualPaymentBody = {
  amount_cents: number;
  tip_cents: number;
  method: "CASH" | "CARD" | "OTHER";
  allocation: "SERVICE" | "CANCELLATION_FEE";
  note?: string | null;
  idempotency_key: string;
  processing_fee_cents?: number | null;
  processing_fee_percentage_bps?: number | null;
  processing_fee_fixed_cents?: number | null;
};
export type ManualPaymentDraft = {
  amount: string;
  tip: string;
  note: string;
  method: ManualPaymentBody["method"];
  feeMode: "UNKNOWN" | "NONE" | "EXACT" | "RATE";
  exactFee: string;
  percentage: string;
  fixedFee: string;
};
export const initialManualPayment: ManualPaymentDraft = {
  amount: "",
  tip: "0",
  note: "",
  method: "CASH",
  feeMode: "UNKNOWN",
  exactFee: "",
  percentage: "",
  fixedFee: "",
};
export function manualPaymentPreview(
  d: ManualPaymentDraft,
  remaining: number | null,
  tipsAllowed: boolean,
  requiresReason: boolean,
) {
  const amount = parseUsd(d.amount),
    tip = tipsAllowed ? parseUsd(d.tip) : 0;
  let fee: number | null = null;
  const fields: Partial<ManualPaymentBody> = {};
  let error: string | null = null;
  if (d.method === "CASH") fee = 0;
  else if (d.feeMode === "NONE") {
    fee = 0;
    fields.processing_fee_cents = 0;
  } else if (d.feeMode === "EXACT") {
    fee = parseUsd(d.exactFee);
    if (fee === null) error = "Enter a valid processing fee.";
    else fields.processing_fee_cents = fee;
  } else if (d.feeMode === "RATE") {
    // Same two-decimal conversion as money: percent × 100 is basis points.
    const bps = parseUsd(d.percentage || "0"),
      fixed = parseUsd(d.fixedFee || "0");
    if (bps === null || bps > 10000 || fixed === null)
      error = "Enter a percentage from 0 to 100 and a valid fixed fee.";
    else {
      fields.processing_fee_percentage_bps = bps;
      fields.processing_fee_fixed_cents = fixed;
      fee = amount === null ? null : Math.round((amount * bps) / 10000) + fixed;
    }
  }
  if (amount === null || amount <= 0 || amount > 2147483647)
    error = "Enter an amount greater than zero.";
  else if (tip === null || tip > amount)
    error = "The tip cannot be greater than the total received.";
  else if (remaining === null || amount - tip > remaining)
    error = "This exceeds the remaining appointment balance.";
  else if (fee !== null && fee > amount)
    error = "The processor fee cannot exceed the total received.";
  else if (requiresReason && !d.note.trim())
    error = "Explain why you are collecting again after a refund.";
  return { amount, tip, fee, fields, error };
}
/** Keep the exact original payload when retrying, including nulls from server recovery. */
export function isManualPaymentBody(
  value: unknown,
): value is ManualPaymentBody {
  if (!value || typeof value !== "object") return false;
  const v = value as ManualPaymentBody;
  return (
    Number.isSafeInteger(v.amount_cents) &&
    v.amount_cents > 0 &&
    Number.isSafeInteger(v.tip_cents) &&
    v.tip_cents >= 0 &&
    v.tip_cents <= v.amount_cents &&
    ["CASH", "CARD", "OTHER"].includes(v.method) &&
    ["SERVICE", "CANCELLATION_FEE"].includes(v.allocation) &&
    (v.allocation !== "CANCELLATION_FEE" || v.tip_cents === 0) &&
    typeof v.idempotency_key === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      v.idempotency_key,
    ) &&
    (v.note == null || typeof v.note === "string") &&
    [
      v.processing_fee_cents,
      v.processing_fee_fixed_cents,
      v.processing_fee_percentage_bps,
    ].every((n) => n == null || (Number.isSafeInteger(n) && n >= 0))
  );
}
/** Only definitive domain rejections of the record request may discard its retry key.
 * Authentication errors, timeouts, 5xx and acknowledgement failures keep it. */
export function paymentRecordRejected(error: unknown) {
  const response = (
    error as { response?: { status?: number; data?: { code?: string } } }
  )?.response;
  return (
    !!response &&
    [409, 422].includes(response.status ?? 0) &&
    [
      "ACTIVE_PAYMENT_REQUEST",
      "PAYMENT_EXCEEDS_REMAINING",
      "REASON_REQUIRED_AFTER_REFUND",
      "TIPS_NOT_ALLOWED",
    ].includes(response.data?.code ?? "")
  );
}
