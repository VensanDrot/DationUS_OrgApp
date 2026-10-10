import type { PaymentAllocation } from "./payment-request.types";

export type BookingPaymentTransactionType = "PAYMENT" | "REFUND";
export type BookingPaymentChannel = "MANUAL" | "ONLINE_CHECKOUT" | "TERMINAL";
export type BookingPaymentProvider = "MOCK" | "STRIPE";
export type BookingPaymentSettlementStatus = "PENDING" | "SUCCEEDED" | "FAILED";

export interface BookingPaymentLedgerRow {
  tax_reconciliation_pending?: boolean;
  id: string;
  organization_id: string;
  booking_id: string;
  type: BookingPaymentTransactionType;
  allocation: PaymentAllocation;
  amount_cents: number;
  tip_cents: number;
  tax_cents: number;
  customer_fee_cents: number;
  external_processing_fee_cents: number | null;
  external_processing_fee_rate_bps: number | null;
  external_processing_fee_fixed_cents: number | null;
  currency: string;
  method: "CASH" | "CARD" | "OTHER";
  channel: BookingPaymentChannel;
  provider: BookingPaymentProvider | null;
  provider_transaction_id: string | null;
  application_fee_cents: number | null;
  settlement_status: BookingPaymentSettlementStatus;
  refund_reconciliation_pending?: boolean;
  refund_in_progress?: boolean;
  refunds_payment_id: string | null;
  reason: string | null;
  note: string | null;
  recorded_by: string | null;
  recorded_by_name: string | null;
  created_at: string;
  customer_billed_cents: number;
  customer_refunded_cents: number;
  net_proceeds_cents: number;
  processing_fee_cents: number;
  platform_fee_cents: number;
  settlement_reconciled: boolean;
  external_processing_fee_untracked: boolean;
  stripe_settlement?: {
    status: "PENDING" | "AVAILABLE";
    gross_cents: number;
    processor_fee_cents: number;
    application_fee_cents: number;
    other_fee_cents: number;
    net_cents: number;
    available_on: string | null;
  } | null;
  // Only present on PAYMENT rows: what's left of this specific payment that can still be
  // refunded, net of any refunds (of any settlement status except FAILED) already taken
  // against it.
  refundable_amount_cents: number | null;
  refundable_tip_cents: number | null;
  refundable_customer_fee_cents: number | null;
}

export interface BookingPaymentAllocationSummary {
  paidCents: number;
  tipCents: number;
  grossCollectedCents: number;
  paymentStatus: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "REFUNDED";
}

export interface BookingPaymentLedger {
  items: BookingPaymentLedgerRow[];
  summary: BookingPaymentAllocationSummary;
  cancellation_fee_summary: BookingPaymentAllocationSummary;
  manual_payment_fee_default: {
    mode: "UNKNOWN" | "NONE" | "EXACT" | "RATE";
    fee_cents: number | null;
    rate_bps: number | null;
    fixed_cents: number | null;
  };
}

export interface BookingTaxPreview {
  currency: string;
  recorded_tax_cents: number;
  remaining_subtotal_cents: number;
  estimated_tax_cents: number;
  estimated_remaining_total_cents: number;
  estimated_booking_total_cents: number;
}

export interface SavedCardChargePreview {
  allocation: PaymentAllocation;
  card_id: string;
  currency: string;
  subtotal_cents: number;
  tax_cents: number;
  tip_cents: number;
  customer_fee_cents: number;
  total_cents: number;
}

export interface OrgTransactionRow extends BookingPaymentLedgerRow {
  enrollment_id?: string;
  booking: {
    id: string;
    branch_name_snapshot: string;
    customer_name_snapshot: string;
    service_name_snapshot: string;
  };
}

export interface OrgTransactionsPage {
  items: OrgTransactionRow[];
  total: number;
  page: number;
  pageSize: number;
  has_more: boolean;
}

export interface OrgTransactionsFilters {
  branch_id?: string;
  type?: BookingPaymentTransactionType;
  settlement_status?: BookingPaymentSettlementStatus;
  channel?: BookingPaymentChannel;
  date_from?: string;
  date_to?: string;
}
