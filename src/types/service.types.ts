// Mirrors the shape returned by /orgs/:org_id/services/*

import type { CustomerPaymentPolicy } from "./customer-payment-policy.types";
export type ServicePriceDisplayMode = "EXACT" | "FROM" | "RANGE";
export type ServiceBookingType = "APPOINTMENT" | "CLASS";
export type ClassBillingMode =
  "PER_SESSION" | "COURSE" | "MEMBERSHIP" | "VISIT_PACK";
export type ClassBillingInterval = "WEEK" | "MONTH";
export type ServiceWorkerSkillLevel = "JUNIOR" | "SENIOR" | "MASTER";
export type ServiceActivationMode = "RESTORE" | "START_FRESH";

export interface ServiceCategory {
  id: string;
  organization_id: string;
  name: string;
  sort_order: number;
  icon: string | null;
  color: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

// List-row shape (from GET /services). Includes attached counts + effective base price.
export interface ServiceListItem {
  /** Assignment status at the explicitly requested branch context. */
  branch_status?: "active" | "inactive" | "not_added";
  id: string;
  organization_id: string;
  category_id: string | null;
  name: string;
  stripe_tax_code: string | null;
  description: string | null;
  booking_type: ServiceBookingType;
  default_capacity: number | null;
  class_billing_mode: ClassBillingMode | null;
  class_sessions_per_cycle: number | null;
  class_billing_interval: ClassBillingInterval | null;
  class_minimum_commitment_cycles: number;
  class_trial_days: number;
  class_allow_proration: boolean;
  class_cancellation_notice_hours: number;
  class_late_cancel_consumes_credit: boolean;
  class_no_show_consumes_credit: boolean;
  duration_minutes: number;
  duration_notes: string | null;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  price_display_mode: ServicePriceDisplayMode;
  price_upper_cents: number | null;
  image_url: string | null;
  banner_url: string | null;
  min_advance_minutes: number;
  max_advance_days: number | null;
  no_show_fee: number | null;
  accepts_tips: boolean;
  customer_payment_policy_override: CustomerPaymentPolicy | null;
  daily_limit_per_worker: number | null;
  is_active: boolean;
  is_public: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  price_cents: number;
  currency: string;
  category: Pick<ServiceCategory, "id" | "name" | "icon" | "color"> | null;
  branches_count: number;
  workers_count: number;
}

export interface BranchAttachment {
  id: string;
  service_id: string;
  branch_id: string;
  is_active: boolean;
  duration_override_minutes: number | null;
  buffer_before_override_minutes: number | null;
  buffer_after_override_minutes: number | null;
  daily_limit_override: number | null;
  no_show_fee_override: number | null;
  customer_payment_policy_override: CustomerPaymentPolicy | null;
  branch: { id: string; name: string; is_active: boolean };
}

export interface WorkerAttachment {
  id: string;
  service_id: string;
  worker_id: string;
  branch_id: string | null;
  is_active: boolean;
  skill_level: ServiceWorkerSkillLevel | null;
  duration_override_minutes: number | null;
  buffer_before_override_minutes: number | null;
  buffer_after_override_minutes: number | null;
  daily_limit_override: number | null;
  no_show_fee_override: number | null;
  worker: {
    id: string;
    is_active: boolean;
    profession: string | null;
    user: { first_name: string; last_name: string };
    image: { id: string; path: string } | null;
  };
  branch: { id: string; name: string } | null;
}

// Detail shape (from GET /services/:id). Adds branch_services, service_workers, base_price.
export interface ServiceDetail extends ServiceListItem {
  branch_services: BranchAttachment[];
  service_workers: WorkerAttachment[];
  base_price_cents: number;
  base_currency: string;
}

export interface ServicePriceRow {
  id: string;
  service_id: string;
  worker_id: string | null;
  branch_id: string | null;
  price_cents: number;
  currency: string;
  active_from: string;
  active_to: string | null;
  reason: string | null;
  created_by: string | null;
  created_at: string;
}

export interface ServiceAddonBranchOverride {
  id: string;
  addon_id: string;
  branch_service_id: string;
  is_available: boolean | null;
  duration_override_minutes: number | null;
  price_override_cents: number | null;
  branch_service: { branch_id: string; branch: { name: string } };
}

export interface ServiceAddonWorkerOverride {
  id: string;
  addon_id: string;
  service_worker_id: string;
  is_available: boolean | null;
  duration_override_minutes: number | null;
  price_override_cents: number | null;
  service_worker: {
    worker_id: string;
    branch_id: string | null;
    worker: { user: { first_name: string; last_name: string } };
    branch: { name: string } | null;
  };
}

export interface ServiceAddon {
  stripe_tax_code?: string | null;
  id: string;
  organization_id?: string;
  service_id?: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  currency: string;
  is_active?: boolean;
  sort_order: number;
  duration_source?: "WORKER" | "BRANCH" | "BASE";
  price_source?: "WORKER" | "BRANCH" | "BASE";
  branch_overrides?: ServiceAddonBranchOverride[];
  worker_overrides?: ServiceAddonWorkerOverride[];
}

export interface ServiceAddonPayload {
  stripe_tax_code?: string | null;
  name: string;
  description?: string | null;
  duration_minutes: number;
  price_cents: number;
  currency: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface ServiceAddonOverridePayload {
  is_available?: boolean | null;
  duration_override_minutes?: number | null;
  price_override_cents?: number | null;
}

// ─── Payloads ───────────────────────────────────────────────────────────────

export interface CreateServicePayload {
  category_id?: string | null;
  name: string;
  stripe_tax_code?: string;
  description?: string | null;
  booking_type?: ServiceBookingType;
  default_capacity?: number | null;
  class_billing_mode?: ClassBillingMode | null;
  class_sessions_per_cycle?: number | null;
  class_billing_interval?: ClassBillingInterval | null;
  class_minimum_commitment_cycles?: number;
  class_trial_days?: number;
  class_allow_proration?: boolean;
  class_cancellation_notice_hours?: number;
  class_late_cancel_consumes_credit?: boolean;
  class_no_show_consumes_credit?: boolean;
  duration_minutes: number;
  duration_notes?: string | null;
  buffer_before_minutes?: number;
  buffer_after_minutes?: number;
  price_cents: number;
  currency?: string;
  price_display_mode?: ServicePriceDisplayMode;
  price_upper_cents?: number | null;
  image_url?: string | null;
  banner_url?: string | null;
  min_advance_minutes?: number;
  max_advance_days?: number | null;
  no_show_fee?: number | null;
  accepts_tips?: boolean;
  customer_payment_policy_override?: CustomerPaymentPolicy | null;
  daily_limit_per_worker?: number | null;
  is_active?: boolean;
  is_public?: boolean;
  branch_ids?: string[];
  worker_ids?: string[];
}

export type UpdateServicePayload = Partial<
  Omit<
    CreateServicePayload,
    "price_cents" | "currency" | "branch_ids" | "worker_ids" | "is_active"
  >
>;

export interface ServiceLifecyclePayload {
  is_active: boolean;
  reason?: string;
  activation_mode?: ServiceActivationMode;
}

export interface AttachBranchPayload {
  branch_id: string;
  confirmation: true;
  is_active?: boolean;
  duration_override_minutes?: number | null;
  buffer_before_override_minutes?: number | null;
  buffer_after_override_minutes?: number | null;
  daily_limit_override?: number | null;
  no_show_fee_override?: number | null;
  customer_payment_policy_override?: CustomerPaymentPolicy | null;
}

export interface UpdateBranchAttachmentPayload {
  is_active?: boolean;
  reason?: string;
  activation_mode?: ServiceActivationMode;
  duration_override_minutes?: number | null;
  buffer_before_override_minutes?: number | null;
  buffer_after_override_minutes?: number | null;
  daily_limit_override?: number | null;
  no_show_fee_override?: number | null;
  customer_payment_policy_override?: CustomerPaymentPolicy | null;
}

export interface AttachWorkerPayload {
  worker_id: string;
  branch_id?: string | null;
  is_active?: boolean;
  skill_level?: ServiceWorkerSkillLevel | null;
  duration_override_minutes?: number | null;
  buffer_before_override_minutes?: number | null;
  buffer_after_override_minutes?: number | null;
  daily_limit_override?: number | null;
  no_show_fee_override?: number | null;
}

export interface UpdateWorkerAttachmentPayload {
  is_active?: boolean;
  skill_level?: ServiceWorkerSkillLevel | null;
  duration_override_minutes?: number | null;
  buffer_before_override_minutes?: number | null;
  buffer_after_override_minutes?: number | null;
  daily_limit_override?: number | null;
  no_show_fee_override?: number | null;
}

export interface SetPricePayload {
  worker_id?: string | null;
  branch_id?: string | null;
  price_cents: number;
  currency?: string;
  active_from?: string;
  reason?: string | null;
}

/** Branch/worker-resolved API rows are already filtered to available add-ons. */
export type EffectiveServiceAddon = Pick<
  ServiceAddon,
  | "id"
  | "name"
  | "description"
  | "duration_minutes"
  | "price_cents"
  | "currency"
  | "sort_order"
> & {
  duration_source: "WORKER" | "BRANCH" | "BASE";
  price_source: "WORKER" | "BRANCH" | "BASE";
};
