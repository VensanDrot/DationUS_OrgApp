import type { CustomerPaymentPolicy } from "../types/customer-payment-policy.types";
export function validatePaymentPolicy(policy: CustomerPaymentPolicy | null) {
  if (!policy) return null;
  if (
    !Number.isInteger(policy.hold_minutes) ||
    policy.hold_minutes < 35 ||
    policy.hold_minutes > 60
  )
    throw new Error("Checkout hold must be between 35 and 60 minutes.");
  if (
    policy.mode === "DEPOSIT_REQUIRED" &&
    (!policy.deposit ||
      !Number.isInteger(policy.deposit.value) ||
      policy.deposit.value <= 0 ||
      policy.deposit.value >
        (policy.deposit.type === "PERCENT" ? 10000 : 2147483647))
  )
    throw new Error("Enter a valid deposit amount.");
  return {
    ...policy,
    deposit: policy.mode === "DEPOSIT_REQUIRED" ? policy.deposit : null,
    pay_later_due:
      policy.mode === "PAY_LATER"
        ? (policy.pay_later_due ?? "AFTER_BOOKING")
        : null,
  };
}
