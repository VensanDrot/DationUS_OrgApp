export interface StripeReconciliationEvent {
  event_id: string;
  event_type: string;
  object_id: string | null;
  status: "FAILED" | "NEEDS_REVIEW";
  error: string | null;
  received_at: string;
  can_reconcile_refund: boolean;
  can_mark_unrelated: boolean;
}

export interface StripeDispute {
  provider_dispute_id: string;
  amount_cents: number;
  currency: string;
  status: string;
  reason: string | null;
  needs_reconciliation: boolean;
  review_event_id: string | null;
  provider_created_at: string;
  booking_payment: null | {
    id: string;
    booking_id: string;
    booking: { customer_name_snapshot: string; service_name_snapshot: string };
  };
}

export interface StripeReconciliationState {
  scan_in_progress: boolean;
  connected: boolean;
  needs_attention_count: number;
  events: StripeReconciliationEvent[];
  disputes: StripeDispute[];
  payment_operations: {
    id: string;
    booking_id: string;
    status: string;
    error_message: string | null;
    updated_at: string;
  }[];
  cursor: null | { last_checked_at: string | null; last_error: string | null };
}

export interface StripeRefundReconciliationPreview {
  refund_id: string;
  booking_id: string;
  payment_id: string;
  amount_cents: number;
  currency: string;
  max_tip_cents: number;
  max_customer_fee_cents: number;
}
