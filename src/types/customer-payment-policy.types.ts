export type CustomerPaymentMode =
  | "BOOK_ONLY"
  | "CUSTOMER_CHOICE"
  | "PAY_LATER"
  | "DEPOSIT_REQUIRED"
  | "FULL_PREPAYMENT";
export type CustomerPaymentDue =
  | "AFTER_BOOKING"
  | "BEFORE_APPOINTMENT"
  | "AFTER_COMPLETION";
export type DepositType = "FIXED" | "PERCENT";
export type DepositRefundPolicy =
  | "REFUNDABLE"
  | "FOLLOW_CANCELLATION_POLICY"
  | "NON_REFUNDABLE";
export type BookingGuarantee = "NONE" | "CARD_ON_FILE_REQUIRED";

export interface CustomerPaymentPolicy {
  version: "v4";
  mode: CustomerPaymentMode;
  pay_later_due: CustomerPaymentDue | null;
  deposit: {
    type: DepositType;
    value: number;
    refund_policy: DepositRefundPolicy;
  } | null;
  hold_minutes: number;
  allow_tips: boolean;
  booking_guarantee: BookingGuarantee;
}

export const BOOK_ONLY_POLICY: CustomerPaymentPolicy = {
  version: "v4",
  mode: "BOOK_ONLY",
  pay_later_due: null,
  deposit: null,
  hold_minutes: 35,
  allow_tips: true,
  booking_guarantee: "NONE",
};
