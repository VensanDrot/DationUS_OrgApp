import type { CustomerPaymentPolicy } from "./customer-payment-policy.types";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type BookingPaymentTiming = "PAY_ON_COMPLETION" | "PREPAID" | "DEPOSIT";
export type BookingPaymentMethod = "CASH" | "CARD" | "OTHER";
export type BookingPaymentStatus =
  | "UNPAID"
  | "PARTIALLY_PAID"
  | "PAID"
  | "REFUNDED";
export type BookingCancellationInitiator =
  | "CUSTOMER_REQUEST"
  | "BUSINESS_DECISION"
  | "STAFF_OVERRIDE";

export interface BookingCancellationTierSnapshot {
  hours_before: number;
  refund_pct: number;
  label: string;
  hours_remaining: number;
  calculated_fee_cents: number;
}

export interface BookingCancellationPreview {
  enrollment_covered: boolean;
  enrollment_credit_effect: "NONE" | "RETAINED" | "RETURNED" | "REFUND_DUE";
  initiator: BookingCancellationInitiator;
  tier: BookingCancellationTierSnapshot | null;
  policy_fee_cents: number;
  final_fee_cents: number;
  waived: boolean;
  currency: string;
  deposit_refund_policy:
    | import("./customer-payment-policy.types").DepositRefundPolicy
    | null;
  deposit_paid_cents: number;
  deposit_refund_due_cents: number;
  deposit_retained_cents: number;
  deposit_credit_cents: number;
  total_cancellation_cost_cents: number;
}

export interface BookingNoShowPreview {
  enrollment_covered: boolean;
  enrollment_credit_effect: "NONE" | "RETAINED" | "RETURNED" | "REFUND_DUE";
  fee_cents: number;
  fee_source:
    | "WORKER_BRANCH"
    | "WORKER"
    | "BRANCH_SERVICE"
    | "SERVICE"
    | "BRANCH"
    | "ORGANIZATION"
    | "NONE"
    | "LEGACY_SNAPSHOT";
  currency: string;
  has_authorized_card: boolean;
  booking_guaranteed: boolean;
  automatic_collection_requested: boolean;
  deposit_refund_policy:
    | import("./customer-payment-policy.types").DepositRefundPolicy
    | null;
  deposit_paid_cents: number;
  deposit_refund_due_cents: number;
  deposit_retained_cents: number;
  deposit_credit_cents: number;
  additional_fee_cents: number;
  total_no_show_cost_cents: number;
}

export interface Booking {
  intake_channel?: "WALK_IN" | "PHONE" | null;
  id: string;
  organization_id: string;
  branch_id: string;
  customer_id: string;
  service_id: string;
  worker_id: string;
  class_session_id: string | null;
  class_enrollment_id: string | null;
  worker_can_manage?: boolean;
  status: BookingStatus;
  source: "STAFF" | "CUSTOMER" | "IMPORT";
  starts_at: string;
  ends_at: string;
  service_name_snapshot: string;
  branch_name_snapshot: string;
  branch_timezone_snapshot: string;
  worker_name_snapshot: string;
  customer_name_snapshot: string;
  duration_minutes: number;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  worker_min_break_minutes: number;
  price_cents: number;
  addon_ids_snapshot?: string[];
  tax_cents: number;
  total_cents: number;
  currency: string;
  payment_timing: BookingPaymentTiming;
  payment_method: BookingPaymentMethod | null;
  payment_status: BookingPaymentStatus;
  deposit_cents: number;
  paid_cents: number;
  class_coverage_cents: number;
  class_credit_consumed: boolean;
  customer_notes: string | null;
  internal_notes: string | null;
  cancellation_reason: string | null;
  cancellation_initiator: BookingCancellationInitiator | null;
  cancellation_tier_snapshot: BookingCancellationTierSnapshot | null;
  cancellation_fee_cents: number;
  cancellation_fee_paid_cents?: number;
  cancellation_fee_payment_status?: BookingPaymentStatus;
  policy_fee_before_deposit_credit_cents: number;
  deposit_refund_policy_snapshot:
    | import("./customer-payment-policy.types").DepositRefundPolicy
    | null;
  deposit_refund_due_cents: number;
  deposit_retained_cents: number;
  deposit_cancellation_credit_cents: number;
  cancellation_fee_waived: boolean;
  cancellation_fee_override_reason: string | null;
  cancelled_at: string | null;
  completed_at: string | null;
  rebooked_from_booking_id: string | null;
  creation_idempotency_key?: string | null;
  customer_payment_policy_snapshot: CustomerPaymentPolicy | null;
  customer_payment_policy_source: { level: string; id: string | null } | null;
  customer_payment_policy_version: string | null;
  required_payment_cents_snapshot: number;
  card_guarantee_required_snapshot: boolean;
  card_guarantee_satisfied_at: string | null;
  tips_allowed_snapshot: boolean;
  customer_terms_version: string | null;
  customer_terms_snapshot: string | null;
  customer_terms_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingHistoryEntry {
  id: string;
  booking_id: string;
  action:
    | "CREATED"
    | "UPDATED"
    | "RESCHEDULED"
    | "REASSIGNED"
    | "REBOOKED"
    | "STATUS_CHANGED"
    | "CANCELLED"
    | "PAYMENT_RECORDED"
    | "PAYMENT_REFUNDED"
    | "PAYMENT_REQUESTED"
    | "PAYMENT_REQUEST_CANCELLED"
    | "PAYMENT_REQUEST_PAID";
  from_status: BookingStatus | null;
  to_status: BookingStatus | null;
  actor_id: string | null;
  reason: string | null;
  changes: Record<string, unknown> | null;
  changed_at: string;
  actor?: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}

export interface BookingSavedCard {
  id: string;
  card_last4: string;
  card_brand: string;
  is_default: boolean;
  saved_at: string;
}

export interface BookingDetail extends Booking {
  addons: {
    id: string;
    service_addon_id: string | null;
    name_snapshot: string;
    description_snapshot: string | null;
    duration_minutes: number;
    price_cents: number;
    currency: string;
  }[];
  rebooked_from: {
    id: string;
    starts_at: string;
    status: BookingStatus;
  } | null;
  rebookings: { id: string; starts_at: string; status: BookingStatus }[];
  history: BookingHistoryEntry[];
  customer: {
    id: string;
    first_name: string;
    last_name: string | null;
    user_id: string | null;
    primary_email: string | null;
    card_last4: string | null;
    card_brand: string | null;
    card_saved_at: string | null;
    cards: BookingSavedCard[];
  } | null;
}

export type WorkerAvailabilityStatus =
  | "AVAILABLE"
  | "BRANCH_CLOSED"
  | "NOT_SCHEDULED"
  | "WORKER_UNAVAILABLE"
  | "NO_SHARED_HOURS"
  | "OUTSIDE_BOOKING_WINDOW"
  | "FULLY_BOOKED"
  | "PRICE_UNAVAILABLE"
  | "DAILY_LIMIT_REACHED"
  | "ADDON_UNAVAILABLE"
  | "SERVICE_INACTIVE";

export interface AvailabilityWorker {
  id: string;
  name: string;
  profession: string | null;
  status: WorkerAvailabilityStatus;
  slots_count: number;
}

export interface AvailabilitySlot {
  starts_at: string;
  ends_at: string;
  worker: { id: string; name: string };
  duration_minutes: number;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  price_cents: number;
  currency: string;
  addons: import("./service.types").ServiceAddon[];
  requires_closing_override: boolean;
  requires_schedule_override?: boolean;
  closing_override_kind:
    | "CLEANUP_AFTER_CLOSE"
    | "APPOINTMENT_AFTER_CLOSE"
    | null;
  closing_override_message: string | null;
}

export interface BookingAvailability {
  date: string;
  timezone: string;
  branch_id: string;
  service_id: string;
  workers: AvailabilityWorker[];
  slots: AvailabilitySlot[];
}

export interface CreateBookingPayload {
  branch_id: string;
  customer_id: string;
  service_id: string;
  worker_id: string;
  starts_at: string;
  class_session_id?: string;
  class_enrollment_id?: string;
  rebooked_from_booking_id?: string;
  creation_idempotency_key?: string;
  addon_ids?: string[];
  payment_timing: BookingPaymentTiming;
  payment_method?: BookingPaymentMethod | null;
  deposit_cents?: number | null;
  record_payment?: boolean;
  customer_notes?: string | null;
  internal_notes?: string | null;
  allow_capacity_override?: boolean;
  allow_customer_conflict?: boolean;
  allow_closing_override?: boolean;
  override_reason?: string | null;
}

export interface RescheduleBookingPayload {
  worker_id: string;
  starts_at: string;
  reason?: string | null;
  allow_customer_conflict?: boolean;
  allow_closing_override?: boolean;
  override_reason?: string | null;
}

export interface AddBookingAddonsPayload {
  addon_ids: string[];
  reason: string;
  confirmation: true;
  allow_customer_conflict?: boolean;
  allow_closing_override?: boolean;
  override_reason?: string | null;
}
