import type {
  BranchAttachment,
  WorkerAttachment,
} from "../types/service.types";
import type { CustomerPaymentPolicy } from "../types/customer-payment-policy.types";
import { validatePaymentPolicy } from "./paymentPolicyForm";
const numeric = [
  "duration_override_minutes",
  "buffer_before_override_minutes",
  "buffer_after_override_minutes",
  "daily_limit_override",
  "no_show_fee_override",
] as const;
export function assignmentDraft(record: BranchAttachment | WorkerAttachment) {
  return {
    duration_override_minutes: String(record.duration_override_minutes ?? ""),
    buffer_before_override_minutes: String(
      record.buffer_before_override_minutes ?? "",
    ),
    buffer_after_override_minutes: String(
      record.buffer_after_override_minutes ?? "",
    ),
    daily_limit_override: String(record.daily_limit_override ?? ""),
    no_show_fee_override: String(record.no_show_fee_override ?? ""),
    skill_level: "skill_level" in record ? (record.skill_level ?? "") : "",
    customer_payment_policy_override: ("customer_payment_policy_override" in
    record
      ? record.customer_payment_policy_override
      : null) as CustomerPaymentPolicy | null,
  };
}
export function assignmentPayload(
  draft: ReturnType<typeof assignmentDraft>,
  worker: boolean,
) {
  const values = Object.fromEntries(
    numeric.map((key) => {
      const text = draft[key].trim(),
        value = text === "" ? null : Number(text),
        max = key === "daily_limit_override" ? 1000 : 1440,
        min =
          key === "duration_override_minutes" || key === "daily_limit_override"
            ? 1
            : 0;
      if (
        value !== null &&
        (!Number.isFinite(value) ||
          value < min ||
          (key !== "no_show_fee_override" &&
            (!Number.isInteger(value) || value > max)))
      )
        throw new Error("Enter valid override values.");
      return [key, value];
    }),
  );
  return {
    ...values,
    ...(worker
      ? { skill_level: draft.skill_level || null }
      : {
          customer_payment_policy_override: validatePaymentPolicy(
            draft.customer_payment_policy_override,
          ),
        }),
  };
}
