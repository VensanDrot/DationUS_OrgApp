import type { Booking } from "../types/booking.types";
import type {
  BookingPaymentLedger,
  BookingTaxPreview,
} from "../types/booking-payment.types";
import type { PaymentRequest } from "../types/payment-request.types";
export function managementPaymentLink(
  booking: Booking,
  requests: PaymentRequest[] | undefined,
  ledger?: BookingPaymentLedger,
  preview?: BookingTaxPreview,
) {
  const allocation = ["CANCELLED", "NO_SHOW"].includes(booking.status)
    ? ("CANCELLATION_FEE" as const)
    : ("SERVICE" as const);
  const summary =
    allocation === "SERVICE"
      ? ledger?.summary
      : ledger?.cancellation_fee_summary;
  const refunded =
    summary?.paymentStatus === "REFUNDED" ||
    (allocation === "SERVICE" && booking.payment_status === "REFUNDED");
  const active = requests?.find((r) =>
    ["OPEN", "PROCESSING"].includes(r.status),
  );
  const remaining = !ledger
    ? null
    : allocation === "SERVICE"
      ? (preview?.remaining_subtotal_cents ?? null)
      : Math.max(
          0,
          booking.cancellation_fee_cents -
            ledger.cancellation_fee_summary.paidCents,
        );
  const collectible =
    requests !== undefined &&
    !active &&
    !refunded &&
    remaining !== null &&
    remaining > 0 &&
    !(allocation === "CANCELLATION_FEE" && booking.cancellation_fee_waived);
  return {
    allocation,
    active,
    remaining,
    collectible,
    refunded,
    tipsAllowed: allocation === "SERVICE" && booking.tips_allowed_snapshot,
  };
}
