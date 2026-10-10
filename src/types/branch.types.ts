export interface OpeningHoursRange {
  start: string;
  end: string;
}

export interface Branch {
  org_policy_defaults: { cancellation_tiers: boolean; no_show_fee: boolean };
  id: string;
  organization_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  timezone: string;
  is_active: boolean;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  address_url: string | null;
  lat: number | null;
  lng: number | null;
  cancellation_tiers: import("./cancellation.types").CancellationTier[] | null;
  no_show_fee: number | null;
  public_booking_enabled_override: boolean | null;
  customer_payment_policy_override:
    | import("./customer-payment-policy.types").CustomerPaymentPolicy
    | null;
  description: string | null;
  logo_url: string | null;
  image_id: string | null;
  opening_hours: Record<string, OpeningHoursRange[]> | null;
  created_at: string;
  updated_at: string;
}

export interface BranchSummary {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  timezone: string;
  is_active: boolean;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  logo_url: string | null;
  rating_average: number | null;
  rating_count: number;
  created_at: string;
}

export interface BranchFormData {
  name: string;
  phone: string;
  email: string;
  timezone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  no_show_fee: string;
  description: string;
}
