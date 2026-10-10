import { parseUsd } from "./money";

/** API decimals may include trailing zeroes; formatting alone is not an edit. */
export function policyFeeValue(value: string | null | undefined): number | string | null {
  if (value == null || value.trim() === "") return null;
  // Invalid drafts still count as edits and must retain the discard guard.
  return parseUsd(value) ?? `invalid:${value}`;
}

type Tier = { label: string; hours_before: number; refund_pct: number };
export function policyFingerprint(tiers: readonly Tier[] | null | undefined, fee: string | null | undefined): string {
  return JSON.stringify([(tiers ?? []).map(tier => [tier.label, tier.hours_before, tier.refund_pct]), policyFeeValue(fee)]);
}
