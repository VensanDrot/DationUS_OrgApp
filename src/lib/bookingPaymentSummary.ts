import type { Booking } from "../types/booking.types";
import type { BookingPaymentLedger, BookingTaxPreview } from "../types/booking-payment.types";

// Display accounting only. Manual collection and server authorization remain separate:
// a fully refunded booking can be deliberately recollected with a reason, but is not debt.
export function bookingPaymentSummary(booking: Booking, ledger: BookingPaymentLedger, tax?: BookingTaxPreview) {
  const service = !["CANCELLED", "NO_SHOW"].includes(booking.status);
  const allocation = service ? "SERVICE" : "CANCELLATION_FEE";
  const summary = service ? ledger.summary : ledger.cancellation_fee_summary;
  const rows = ledger.items.filter(row => row.allocation === allocation);
  const sum = (type: "PAYMENT" | "REFUND", status: "SUCCEEDED" | "PENDING", field: "amount_cents" | "tip_cents" = "amount_cents") =>
    rows.filter(row => row.type === type && row.settlement_status === status).reduce((total, row) => total + row[field], 0);
  const owed = service ? Math.max(0, booking.total_cents - booking.class_coverage_cents) : booking.cancellation_fee_waived ? 0 : booking.cancellation_fee_cents;
  const expecting = summary.paymentStatus === "UNPAID" || summary.paymentStatus === "PARTIALLY_PAID";
  const estimated = service && expecting && !!tax?.remaining_subtotal_cents;
  const charged = sum("PAYMENT", "SUCCEEDED"), refunded = sum("REFUND", "SUCCEEDED");
  return {
    service, expecting, estimated, status: summary.paymentStatus,
    charged, refunded, pendingRefund: sum("REFUND", "PENDING"),
    tips: sum("PAYMENT", "SUCCEEDED", "tip_cents"),
    refundedTips: sum("REFUND", "SUCCEEDED", "tip_cents"),
    netPaid: charged - refunded,
    tax: (tax?.recorded_tax_cents ?? booking.tax_cents) + (estimated ? tax?.estimated_tax_cents ?? 0 : 0),
    total: estimated ? tax!.estimated_booking_total_cents : owed,
    remaining: estimated ? tax!.estimated_remaining_total_cents : expecting ? Math.max(0, owed - summary.paidCents) : 0,
  };
}
