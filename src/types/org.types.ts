export interface OrgSettings {
  id: string;
  slug: string;
  company_name: string;
  business_field: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  twitter: string | null;
  timezone: string;
  language: "en" | "ru" | "es";
  cancellation_tiers: import("./cancellation.types").CancellationTier[] | null;
  no_show_fee: string | null;
  public_booking_enabled: boolean;
  customer_online_payments_enabled: boolean;
  customer_payment_policy: import("./customer-payment-policy.types").CustomerPaymentPolicy;
  manual_payment_fee_mode: "UNKNOWN" | "NONE" | "EXACT" | "RATE";
  manual_payment_fee_cents: number | null;
  manual_payment_fee_rate_bps: number | null;
  manual_payment_fee_fixed_cents: number | null;
  status: string;
  logo_url: string | null;
  image_id: string | null;
  created_at: string;
  updated_at: string;
}
