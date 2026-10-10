import { validatePaymentPolicy } from "./paymentPolicyForm";
import type { CustomerPaymentPolicy } from "../types/customer-payment-policy.types";
import { parseUsd } from "./money";
import type {
  CreateServicePayload,
  ClassBillingMode,
  ServicePriceDisplayMode,
} from "../types/service.types";
export const emptyService = {
  paymentPolicy: null as CustomerPaymentPolicy | null,
  name: "",
  bookingType: "APPOINTMENT" as "APPOINTMENT" | "CLASS",
  description: "",
  tax: "",
  category: "",
  duration: "30",
  before: "0",
  after: "0",
  price: "0",
  upper: "",
  display: "EXACT" as ServicePriceDisplayMode,
  advance: "0",
  days: "",
  limit: "",
  noShow: "",
  tips: true,
  active: true,
  public: true,
  capacity: "10",
  billing: "PER_SESSION" as ClassBillingMode,
  sessions: "",
  interval: "MONTH" as "MONTH" | "WEEK",
  commitment: "0",
  trial: "0",
  notice: "0",
  lateCredit: true,
  noShowCredit: true,
};
export type ServiceDraft = typeof emptyService;
export function servicePayload(
  f: ServiceDraft,
  program: boolean,
): CreateServicePayload {
  function invalid(message: string, section: string): never {
    throw Object.assign(new Error(message), { section });
  }
  function integer(value: string, min: number, max: number, section = "rules") {
    if (!/^\d+$/.test(value.trim()))
      invalid(
        "Enter whole numbers for duration, limits, and class settings.",
        section,
      );
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < min || n > max)
      invalid("One or more numbers are outside the allowed range.", section);
    return n;
  }
  function money(value: string, section = "pricing") {
    const cents = parseUsd(value);
    if (cents === null || cents > 2147483647)
      invalid("Enter a valid amount with at most two decimal places.", section);
    return cents;
  }
  if (
    !f.name.trim() ||
    f.name.trim().length > 255 ||
    f.description.length > 5000
  )
    invalid("Check the service name and description.", "details");
  if (!/^txcd_\d{8}$/.test(f.tax)) invalid("Choose a tax category.", "pricing");
  const price = money(f.price),
    upper = f.display === "RANGE" ? money(f.upper) : null;
  if (upper !== null && upper <= price)
    invalid("Upper price must be greater than base price.", "pricing");
  let paymentPolicy;
  try { paymentPolicy=validatePaymentPolicy(f.paymentPolicy); } catch(e) { invalid((e as Error).message,"rules"); }
  return {
    customer_payment_policy_override: paymentPolicy,
    name: f.name.trim(),
    description: f.description.trim() || null,
    stripe_tax_code: f.tax,
    category_id: f.category || null,
    booking_type: program ? "CLASS" : "APPOINTMENT",
    duration_minutes: integer(f.duration, 1, 1440, "details"),
    buffer_before_minutes: integer(f.before, 0, 1440),
    buffer_after_minutes: integer(f.after, 0, 1440),
    price_cents: price,
    currency: "USD",
    price_display_mode: f.display,
    price_upper_cents: upper,
    min_advance_minutes: integer(f.advance, 0, 5256000),
    max_advance_days: f.days.trim() ? integer(f.days, 0, 3650) : null,
    daily_limit_per_worker: f.limit.trim() ? integer(f.limit, 1, 1000) : null,
    no_show_fee: f.noShow.trim() ? money(f.noShow, "rules") / 100 : null,
    accepts_tips: f.tips,
    is_active: f.active,
    is_public: f.public,
    default_capacity: program ? integer(f.capacity, 2, 10000, "billing") : null,
    class_billing_mode: program ? f.billing : null,
    class_sessions_per_cycle:
      program &&
      f.billing !== "PER_SESSION" &&
      (f.billing !== "MEMBERSHIP" || f.sessions.trim())
        ? integer(f.sessions, 1, f.billing === "COURSE" ? 52 : 1000, "billing")
        : null,
    class_billing_interval:
      program && f.billing === "MEMBERSHIP" ? f.interval : null,
    class_minimum_commitment_cycles:
      program && f.billing === "MEMBERSHIP"
        ? integer(f.commitment, 0, 120, "billing")
        : 0,
    class_trial_days:
      program && f.billing === "MEMBERSHIP"
        ? integer(f.trial, 0, 365, "billing")
        : 0,
    class_cancellation_notice_hours: program
      ? integer(f.notice, 0, 8760, "billing")
      : 0,
    class_allow_proration: false,
    class_late_cancel_consumes_credit: program ? f.lateCredit : true,
    class_no_show_consumes_credit: program ? f.noShowCredit : true,
  };
}

export function serviceDraft(
  s: import("../types/service.types").ServiceDetail,
): ServiceDraft {
  return {
    paymentPolicy: s.customer_payment_policy_override ?? null,
    name: s.name,
    bookingType: s.booking_type ?? "APPOINTMENT",
    description: s.description ?? "",
    tax: s.stripe_tax_code ?? "",
    category: s.category_id ?? "",
    duration: String(s.duration_minutes),
    before: String(s.buffer_before_minutes),
    after: String(s.buffer_after_minutes),
    price: (s.base_price_cents / 100).toFixed(2),
    upper:
      s.price_upper_cents == null ? "" : (s.price_upper_cents / 100).toFixed(2),
    display: s.price_display_mode,
    advance: String(s.min_advance_minutes),
    days: s.max_advance_days == null ? "" : String(s.max_advance_days),
    limit:
      s.daily_limit_per_worker == null ? "" : String(s.daily_limit_per_worker),
    noShow: s.no_show_fee == null ? "" : String(s.no_show_fee),
    tips: s.accepts_tips,
    active: s.is_active,
    public: s.is_public,
    capacity: String(s.default_capacity ?? 10),
    billing: s.class_billing_mode ?? "PER_SESSION",
    sessions:
      s.class_sessions_per_cycle == null
        ? ""
        : String(s.class_sessions_per_cycle),
    interval: s.class_billing_interval ?? "MONTH",
    commitment: String(s.class_minimum_commitment_cycles),
    trial: String(s.class_trial_days),
    notice: String(s.class_cancellation_notice_hours),
    lateCredit: s.class_late_cancel_consumes_credit,
    noShowCredit: s.class_no_show_consumes_credit,
  };
}
export function servicePatch(
  f: ServiceDraft,
  initial: ServiceDraft,
  program: boolean,
): import("../types/service.types").UpdateServicePayload {
  const body = servicePayload(f, program);
  const mapping: Partial<Record<keyof ServiceDraft, keyof typeof body>> = {
    paymentPolicy: "customer_payment_policy_override",
    name: "name",
    bookingType: "booking_type",
    description: "description",
    tax: "stripe_tax_code",
    category: "category_id",
    duration: "duration_minutes",
    before: "buffer_before_minutes",
    after: "buffer_after_minutes",
    upper: "price_upper_cents",
    display: "price_display_mode",
    advance: "min_advance_minutes",
    days: "max_advance_days",
    limit: "daily_limit_per_worker",
    noShow: "no_show_fee",
    tips: "accepts_tips",
    public: "is_public",
    capacity: "default_capacity",
    sessions: "class_sessions_per_cycle",
    interval: "class_billing_interval",
    commitment: "class_minimum_commitment_cycles",
    trial: "class_trial_days",
    notice: "class_cancellation_notice_hours",
    lateCredit: "class_late_cancel_consumes_credit",
    noShowCredit: "class_no_show_consumes_credit",
    billing: "class_billing_mode",
  };
  const patch: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(mapping))
    if (
      JSON.stringify(f[key as keyof ServiceDraft]) !==
      JSON.stringify(initial[key as keyof ServiceDraft])
    )
      patch[field] = body[field];
  if (f.display !== initial.display)
    patch.price_upper_cents = body.price_upper_cents;
  if (program && f.billing !== initial.billing)
    for (const key of [
      "class_billing_mode",
      "class_sessions_per_cycle",
      "class_billing_interval",
      "class_minimum_commitment_cycles",
      "class_trial_days",
    ] as const)
      patch[key] = body[key];
  if (f.bookingType !== initial.bookingType) {
    patch.booking_type = body.booking_type;
    patch.default_capacity = body.default_capacity;
    for (const key of Object.keys(body) as (keyof typeof body)[]) {
      if (key.startsWith("class_")) patch[key] = body[key];
    }
  }
  return patch;
}
