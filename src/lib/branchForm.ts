import type { Branch } from "../types/branch.types";
import { validatePaymentPolicy } from "./paymentPolicyForm";
import { parseUsd } from "./money";
export function branchDraft(b?: Branch) {
  return {
    customer_payment_policy_override:
      b?.customer_payment_policy_override ?? null,
    public_booking_enabled_override: b?.public_booking_enabled_override ?? null,
    name: b?.name ?? "",
    is_active: b?.is_active ?? true,
    phone: b?.phone ?? "",
    email: b?.email ?? "",
    timezone: b?.timezone ?? "America/New_York",
    address: b?.address ?? "",
    city: b?.city ?? "",
    state: b?.state ?? "",
    zip_code: b?.zip_code ?? "",
    address_url: b?.address_url ?? "",
    description: b?.description ?? "",
    no_show_fee: b?.no_show_fee == null ? "" : String(b.no_show_fee),
    tiers: (b?.cancellation_tiers ?? []).map((t) => ({
      label: t.label,
      hours: String(t.hours_before),
      refund: String(t.refund_pct),
    })),
    customHours: b?.opening_hours != null,
    hours: Object.fromEntries(
      Array.from({ length: 7 }, (_, i) => [
        String(i),
        (b?.opening_hours?.[String(i)] ?? []).map((r) => ({ ...r })),
      ]),
    ),
  };
}
export type BranchDraft = ReturnType<typeof branchDraft>;
export function branchTierErrors(tiers:BranchDraft["tiers"]):Record<string,string> {
  const errors:Record<string,string>={};
  const seen=new Set<number>();
  tiers.forEach((tier,index)=>{
    if(!tier.label.trim())errors[`tier-${index}-label`]="Enter a label for this tier.";
    else if(tier.label.length>100)errors[`tier-${index}-label`]="Use 100 characters or fewer for the tier label.";
    if(!/^\d+$/.test(tier.hours)||!Number.isSafeInteger(Number(tier.hours))||Number(tier.hours)>2147483647)errors[`tier-${index}-hours`]="Enter a whole number of hours, 0 or more.";
    else if(seen.has(Number(tier.hours)))errors[`tier-${index}-hours`]="Each cancellation tier needs a different notice period.";
    else seen.add(Number(tier.hours));
    if(!/^\d+(?:\.\d{1,2})?$/.test(tier.refund)||Number(tier.refund)>100)errors[`tier-${index}-refund`]="Enter a refund percentage from 0 to 100, with at most two decimal places.";
  });
  return errors;
}
export function branchPayload(
  f: BranchDraft,
  defaults?: { cancellation_tiers: boolean; no_show_fee: boolean },
) {
  if (!f.name.trim() || f.name.trim().length > 255)
    throw new Error("Enter a branch name.");
  try {
    new Intl.DateTimeFormat("en", { timeZone: f.timezone }).format(new Date());
  } catch {
    throw new Error("Choose a valid time zone.");
  }
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
    throw new Error("Enter a valid email address.");
  if (f.state.trim() && !/^[a-zA-Z]{2}$/.test(f.state.trim()))
    throw new Error("Use a two-letter state code.");
  if (f.address_url.trim()) {
    try {
      const u = new URL(f.address_url);
      if (!["https:", "http:"].includes(u.protocol)) throw new Error();
    } catch {
      throw new Error("Enter a valid address link.");
    }
  }
  if(f.phone.trim() && (!/^\+?[\d\s().-]+$/.test(f.phone.trim()) || f.phone.replace(/\D/g,"").length<7 || f.phone.replace(/\D/g,"").length>15))throw new Error("Enter a valid phone number, including the country code.");
  const fee = f.no_show_fee.trim() ? parseUsd(f.no_show_fee) : null;
  if (f.no_show_fee.trim() && (fee === null || fee > 2147483647))
    throw new Error("Enter a valid amount with at most two decimal places.");
  if (defaults?.no_show_fee === false && fee === null)
    throw new Error("Set a no-show fee; the organization has no default.");
  if (defaults?.cancellation_tiers === false && !f.tiers.length)
    throw new Error(
      "Add a cancellation tier; the organization has no default.",
    );
  const tiers = f.tiers.map((t) => {
    if (
      !t.label.trim() ||
      t.label.length > 100 ||
      !/^\d+$/.test(t.hours) ||
      !Number.isSafeInteger(Number(t.hours)) ||
      Number(t.hours) > 2147483647 ||
      !/^\d+(?:\.\d{1,2})?$/.test(t.refund) ||
      Number(t.refund) > 100
    )
      throw new Error(
        "Check the cancellation tier labels, hours, and refund percentages.",
      );
    return {
      label: t.label.trim(),
      hours_before: Number(t.hours),
      refund_pct: Number(t.refund),
    };
  });
  if (new Set(tiers.map((t) => t.hours_before)).size !== tiers.length)
    throw new Error("Each cancellation tier needs a different notice period.");
  const hours = Object.fromEntries(
    Array.from({ length: 7 }, (_, i) => [
      String(i),
      [...(f.hours[String(i)] ?? [])].sort((a, b) =>
        a.start.localeCompare(b.start),
      ),
    ]),
  );
  if (f.customHours)
    for (const ranges of Object.values(hours)) {
      for (let i = 0; i < ranges.length; i++) {
        const r = ranges[i];
        if (
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.start) ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.end) ||
          r.end <= r.start ||
          (i > 0 && r.start < ranges[i - 1].end)
        )
          throw new Error(
            "Opening hours must use HH:MM, end after the start, and not overlap.",
          );
      }
    }
  return {
    customer_payment_policy_override: validatePaymentPolicy(
      f.customer_payment_policy_override,
    ),
    public_booking_enabled_override: f.public_booking_enabled_override,
    name: f.name.trim(),
    is_active: f.is_active,
    phone: f.phone.trim() || null,
    email: f.email.trim() || null,
    timezone: f.timezone,
    address: f.address.trim() || null,
    city: f.city.trim() || null,
    state: f.state.trim().toUpperCase() || null,
    zip_code: f.zip_code.trim() || null,
    address_url: f.address_url.trim() || null,
    description: f.description.trim() || null,
    no_show_fee: fee === null ? null : fee / 100,
    cancellation_tiers: tiers.length ? tiers : null,
    opening_hours: f.customHours ? hours : null,
  };
}
