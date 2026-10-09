export type ClassSessionStatus = "SCHEDULED" | "CANCELLED" | "COMPLETED";

export interface ClassSession {
  id: string;
  organization_id: string;
  branch_id: string;
  service_id: string;
  lead_worker_id: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  minimum_attendees: number;
  booking_cutoff_minutes: number;
  booked_spots: number;
  held_spots: number;
  available_spots: number;
  minimum_met: boolean;
  booking_open: boolean;
  status: ClassSessionStatus;
  service_name_snapshot: string;
  worker_name_snapshot: string;
  duration_minutes: number;
  price_cents: number;
  currency: string;
  notes: string | null;
  series_id: string | null;
  series: null | {
    id: string;
    name: string;
    billing_mode: "PER_SESSION" | "COURSE" | "MEMBERSHIP" | "VISIT_PACK";
    expected_session_count: number | null;
    billing_interval: "WEEK" | "MONTH" | null;
    sessions_per_cycle: number | null;
  };
  branch: { id: string; name: string; timezone: string };
  workers: {
    role: "LEAD" | "ASSISTANT";
    worker: { id: string; user: { first_name: string; last_name: string } };
  }[];
}

export interface ClassSessionAttendee {
  id: string;
  customer_id: string;
  customer_name_snapshot: string;
  status: string;
  payment_status?: string;
  paid_cents?: number;
  total_cents?: number;
  class_enrollment_id: string | null;
  class_enrollment?: { status: string } | null;
  class_coverage_cents?: number;
  payments?: {
    id: string;
    amount_cents: number;
    tip_cents: number;
    channel: "MANUAL" | "ONLINE_CHECKOUT" | "TERMINAL";
    provider: "STRIPE" | "MOCK" | null;
    refunded_by: { amount_cents: number; tip_cents: number }[];
  }[];
}

export interface ClassSessionDetail extends ClassSession {
  bookings: ClassSessionAttendee[];
  events: {
    id: string;
    action: string;
    actor_id: string | null;
    created_at: string;
    changes: { reason?: string };
  }[];
}

export interface ClassSessionList {
  items: ClassSession[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateClassSessionInput {
  branch_id: string;
  service_id: string;
  lead_worker_id: string;
  assistant_worker_ids?: string[];
  starts_at: string;
  capacity?: number;
  minimum_attendees?: number;
  booking_cutoff_minutes?: number;
  repeat_weekly_count: number;
  occurrences?: { starts_at: string }[];
  notes?: string;
  series_name?: string;
}

export interface ClassSessionLifecycleInput {
  reason: string;
  custom_message?: string;
  notify_attendees: boolean;
}
