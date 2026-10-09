import type { Booking } from "../types/booking.types";
import type { BookingPaymentLedger } from "../types/booking-payment.types";

// Mirror the server's allocation/balance rules for preview and validation.
// The transaction on the server remains authoritative at submission time.
export function cashCollection(
  booking: Booking,
  ledger?: BookingPaymentLedger,
) {
  const feeOnly =
    booking.status === "CANCELLED" || booking.status === "NO_SHOW";
  const allocation = feeOnly ? "CANCELLATION_FEE" : "SERVICE";
  const collectible =
    !feeOnly ||
    (!booking.cancellation_fee_waived && booking.cancellation_fee_cents > 0);
  const owed = feeOnly
    ? booking.cancellation_fee_cents
    : Math.max(0, booking.total_cents - booking.class_coverage_cents);
  const paid = ledger
    ? feeOnly
      ? ledger.cancellation_fee_summary.paidCents
      : ledger.summary.paidCents
    : null;
  return {
    allocation,
    collectible,
    tipsAllowed: !feeOnly && booking.tips_allowed_snapshot,
    remaining:
      paid === null ? null : collectible ? Math.max(0, owed - paid) : 0,
  } as const;
}
