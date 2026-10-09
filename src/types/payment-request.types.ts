export type PaymentRequestStatus =
  | "OPEN"
  | "PROCESSING"
  | "PAID"
  | "EXPIRED"
  | "CANCELLED"
  | "FAILED";
export type PaymentRequestProvider = "MOCK" | "STRIPE";
export type PaymentAllocation = "SERVICE" | "CANCELLATION_FEE";

export interface PaymentRequest {
  is_tip_only: boolean;
  id: string;
  organization_id: string;
  booking_id: string;
  branch_id: string;
  allocation: PaymentAllocation;
  principal_cents: number;
  subtotal_cents: number | null;
  tax_cents: number;
  tip_cents: number;
  customer_fee_cents: number;
  currency: string;
  tips_allowed: boolean;
  status: PaymentRequestStatus;
  provider: PaymentRequestProvider;
  payment_url: string;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
  email_queued?: boolean;
}

export interface PublicPaymentRequest {
  is_tip_only: boolean;
  status: PaymentRequestStatus;
  provider: PaymentRequestProvider;
  business_name: string;
  save_card_consent_version: string;
  save_card_consent_text: string;
  service_name: string;
  branch_name: string;
  starts_at: string;
  timezone: string;
  allocation: PaymentAllocation;
  principal_cents: number;
  subtotal_cents: number | null;
  tax_cents: number;
  tip_cents: number;
  customer_fee_cents: number;
  total_cents: number;
  currency: string;
  tips_allowed: boolean;
  expires_at: string;
  paid_at: string | null;
  save_card_requested: boolean;
}
