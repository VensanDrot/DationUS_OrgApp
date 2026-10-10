export type ClassEnrollmentStatus =
  | "PENDING"
  | "ACTIVE"
  | "PAUSED"
  | "PAST_DUE"
  | "CANCELLED"
  | "COMPLETED";

export interface ClassEnrollment {
  id: string;
  stripe_subscription_id?: string | null;
  online_collection_active?: boolean;
  subscription_change?: boolean;
  organization_id: string;
  branch_id: string;
  service_id: string;
  series_id: string | null;
  customer_id: string;
  billing_mode: "COURSE" | "MEMBERSHIP" | "VISIT_PACK";
  status: ClassEnrollmentStatus;
  starts_at: string;
  ends_at: string | null;
  cycle_starts_at: string | null;
  cycle_ends_at: string | null;
  credits_granted: number | null;
  credits_used: number;
  refunded_visits: number;
  payment_due_at?: string | null;
  course_refund_review_required?: boolean;
  course_cancellation_adjustments?: {
    session_id: string;
    requires_review?: boolean;
  }[];
  session_refund_allocations?: { session_id: string; amount_cents: number }[];
  course_refunds_due: { session_id: string; amount_cents: number }[];
  cycles_billed: number;
  price_cents: number;
  billed_cents: number;
  paid_cents: number;
  refunded_cents: number;
  balance_cents: number;
  currency: string;
  minimum_commitment_ends_at: string | null;
  cancel_at_cycle_end: boolean;
  customer: { id: string; first_name: string; last_name: string | null };
  service: { id: string; name: string };
  branch: { id: string; name: string; timezone: string };
  series: {
    id: string;
    name: string;
    sessions?: { id: string; starts_at: string }[];
  } | null;
  attendance_count: number;
  transactions: {
    id: string;
    type: "PAYMENT" | "REFUND";
    amount_cents: number;
    currency: string;
    method: "CASH" | "CARD" | "OTHER";
    channel: "MANUAL" | "ONLINE_CHECKOUT" | "SAVED_CARD" | "OFF_SESSION";
    provider: "MOCK" | "STRIPE" | null;
    settlement_status: string;
    refunds_payment_id: string | null;
    refundable_cents: number;
    note: string | null;
    created_at: string;
  }[];
}

export interface ClassEnrollmentList {
  items: ClassEnrollment[];
  total: number;
  page: number;
  page_size: number;
}
