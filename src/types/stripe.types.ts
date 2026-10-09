export type StripeConnectStatus = "NOT_CONNECTED" | "PENDING" | "CONNECTED";

export interface StripeStatus {
  status: StripeConnectStatus;
  charges_enabled: boolean;
  missing_service_tax_codes: number;
  fee_disclosure: {
    version: string;
    merchant_of_record: "CONNECTED_ORGANIZATION";
    stripe_processing_fees_apply: boolean;
    stripe_notice: string;
    stripe_pricing_url: string;
    dationus_fee: {
      payer: "CUSTOMER";
      type: "NONE" | "FIXED" | "PERCENT";
      fixed_cents: number | null;
      percent_bps: number | null;
      basis: "PRE_TAX_PRINCIPAL_EXCLUDING_TIPS";
    };
  };
  fee_acknowledgement_current: boolean;
  fee_acknowledged_at: string | null;
  tax: {
    ready: boolean;
    livemode?: boolean;
    settings_status: string;
    missing_fields: string[];
    head_office?: {
      line1?: string | null;
      line2?: string | null;
      city?: string | null;
      state?: string | null;
      postal_code?: string | null;
      country?: string | null;
    } | null;
    active_registrations: {
      id: string;
      country: string;
      state: string | null;
      active_from: number;
      expires_at: number | null;
    }[];
  };
}
