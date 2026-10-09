export interface CancellationTier {
  hours_before: number;
  refund_pct: number;
  label: string;
}

export const DEFAULT_CANCELLATION_TIERS: CancellationTier[] = [
  { hours_before: 48, refund_pct: 100, label: "2+ days before" },
  { hours_before: 24, refund_pct: 50, label: "Same day" },
  { hours_before: 0, refund_pct: 0, label: "Less than 24h" },
];
