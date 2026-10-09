import type { BookingStatus } from "./booking.types";

export type DashboardPeriod = "week" | "month";
export type DashboardAnalyticsRange = "week" | "month" | "lifetime" | "custom";

export interface DashboardAnalyticsPoint {
  bucket_start: string;
  expected_cents: number;
  customer_payments_cents: number;
  refunded_cents: number;
  net_tips_cents: number;
  net_tax_cents: number;
  net_customer_fees_cents: number;
  revenue_after_refunds_cents: number;
  net_business_proceeds_cents: number;
  net_tip_proceeds_cents: number;
  net_tax_proceeds_cents: number;
  net_platform_fee_impact_cents: number;
  net_settlement_adjustment_cents: number;
  dispute_adjustments_cents: number;
  allocated_business_processing_fee_cents: number;
  allocated_tip_processing_fee_cents: number;
  allocated_tax_processing_fee_cents: number;
  allocated_customer_fee_processing_fee_cents: number;
  stripe_processing_fees_cents: number;
  external_processing_fees_cents: number;
  platform_fees_cents: number;
  net_proceeds_cents: number;
  available_stripe_proceeds_cents: number;
  pending_net_proceeds_cents: number;
  cumulative_revenue_after_refunds_cents: number;
  cumulative_net_business_proceeds_cents: number;
  cumulative_net_proceeds_cents: number;
  unreconciled_stripe_count: number;
  pending_stripe_count: number;
  untracked_external_fee_count: number;
}

export type DashboardAnalyticsTotals = Omit<
  DashboardAnalyticsPoint,
  | "bucket_start"
  | "cumulative_revenue_after_refunds_cents"
  | "cumulative_net_business_proceeds_cents"
  | "cumulative_net_proceeds_cents"
>;

export interface DashboardAnalytics {
  mode: DashboardAnalyticsRange;
  granularity: "day" | "week" | "month";
  start_date: string | null;
  end_date: string | null;
  booking_count: number;
  completed_count: number;
  currencies: {
    currency: string;
    totals: DashboardAnalyticsTotals;
    series: DashboardAnalyticsPoint[];
    payment_methods: {
      method: "CASH" | "CARD" | "OTHER";
      payments_cents: number;
      refunds_cents: number;
      net_cents: number;
    }[];
  }[];
  services: {
    service_id: string;
    service_name: string;
    booking_count: number;
    completed_count: number;
  }[];
}

export interface DashboardCurrencyValue {
  currency: string;
  amount_cents: number;
}

export interface DashboardBranch {
  id: string;
  name: string;
  timezone: string;
  is_active: boolean;
}

export interface DashboardUpcomingBooking {
  id: string;
  status: BookingStatus;
  starts_at: string;
  ends_at: string;
  customer_name_snapshot: string;
  worker_name_snapshot: string;
  service_name_snapshot: string;
  branch_name_snapshot: string;
  branch_timezone_snapshot: string;
  total_cents: number;
  currency: string;
}

export interface DashboardToday {
  generated_at: string;
  branches: DashboardBranch[];
  local_dates: { branch_id: string; timezone: string; date: string }[];
  status_counts: Record<BookingStatus, number>;
  booked_value_by_currency: DashboardCurrencyValue[];
  upcoming_counts: { total: number; pending: number; confirmed: number };
  upcoming: DashboardUpcomingBooking[];
}

export interface DashboardPeriodMetrics {
  status_counts: Record<BookingStatus, number>;
  booking_count: number;
  completed_count: number;
  booked_value_by_currency: DashboardCurrencyValue[];
  completed_value_by_currency: DashboardCurrencyValue[];
  average_ticket_by_currency: DashboardCurrencyValue[];
}

export interface DashboardSummary {
  period: DashboardPeriod;
  ranges?: {
    branch_id: string;
    timezone: string;
    start_date: string;
    end_date: string;
  }[];
  current: DashboardPeriodMetrics;
  previous: DashboardPeriodMetrics;
  changes: {
    booking_count_percent: number | null;
    completed_count_percent: number | null;
    booked_value_percent_by_currency: {
      currency: string;
      percent: number | null;
    }[];
  };
  cancellations: {
    window_days: number;
    cancelled_count: number;
    no_show_count: number;
    waived_count: number;
    recorded_fee_by_currency: DashboardCurrencyValue[];
  };
}

export interface DashboardWorkerUtilization {
  period: DashboardPeriod;
  totals: {
    scheduled_minutes: number;
    booked_minutes: number;
    utilization_percent: number | null;
  };
  workers: {
    worker_id: string;
    worker_name: string;
    profession: string | null;
    branch_count: number;
    scheduled_minutes: number;
    booked_minutes: number;
    utilization_percent: number | null;
  }[];
}

export interface DashboardTopServices {
  period: DashboardPeriod;
  services: {
    service_id: string;
    service_name: string;
    booking_count: number;
    completed_count: number;
    booked_value_by_currency: DashboardCurrencyValue[];
    completed_value_by_currency: DashboardCurrencyValue[];
  }[];
}
