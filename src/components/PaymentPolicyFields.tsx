import { useState } from "react";
import { View } from "react-native";
import {
  BOOK_ONLY_POLICY,
  type CustomerPaymentPolicy,
} from "../types/customer-payment-policy.types";
import { useT } from "../lib/i18n";
import { parseUsd } from "../lib/money";
import { Field } from "./Field";
import { ToggleField } from "./ToggleField";
import { OptionPicker } from "./WorkflowControls";
import { Muted } from "./ui";

function NumberField({
  label,
  value,
  decimal = false,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  decimal?: boolean;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(String(decimal ? value / 100 : value));
  const parsed = decimal
    ? parseUsd(text)
    : /^\d+$/.test(text)
      ? Number(text)
      : null;
  const [observed, setObserved] = useState(value);
  if (observed !== value) {
    setObserved(value);
    if (value !== (parsed ?? -1))
      setText(String(decimal ? value / 100 : value));
  }
  return (
    <Field
      label={label}
      value={text}
      editable={!disabled}
      keyboardType={decimal ? "decimal-pad" : "number-pad"}
      onChangeText={(next) => {
        setText(next);
        onChange(
          decimal
            ? (parseUsd(next) ?? -1)
            : /^\d+$/.test(next)
              ? Number(next)
              : -1,
        );
      }}
    />
  );
}
export function PaymentPolicyFields({
  value,
  onChange,
  disabled = false,
  label = "Override parent payment policy",
  inheritDescription,
}: {
  value: CustomerPaymentPolicy | null;
  onChange: (value: CustomerPaymentPolicy | null) => void;
  disabled?: boolean;
  label?: string;
  inheritDescription?: string;
}) {
  const t = useT();
  const policy = value ?? BOOK_ONLY_POLICY;
  const change = (patch: Partial<CustomerPaymentPolicy>) =>
    onChange({ ...policy, ...patch });
  const options = (rows: string[][]) =>
    rows.map(([value, label]) => ({ value, label: t(label) }));
  const modes = [
    [
      "BOOK_ONLY",
      "Book without online payment",
      "Customers can book without paying online.",
    ],
    [
      "CUSTOMER_CHOICE",
      "Customer chooses - pay now or later",
      "Customers choose whether to pay online or at the appointment.",
    ],
    [
      "PAY_LATER",
      "Book now, payment due later",
      "Confirm the booking now and collect payment when it becomes due.",
    ],
    [
      "DEPOSIT_REQUIRED",
      "Require a deposit",
      "Customers pay a deposit to confirm their booking.",
    ],
    [
      "FULL_PREPAYMENT",
      "Require full payment",
      "Customers pay in full to confirm their booking.",
    ],
  ];
  return (
    <View style={{ gap: 16 }}>
      <ToggleField
        label={t(label)}
        description={inheritDescription ? t(inheritDescription) : undefined}
        value={value !== null}
        onChange={(enabled) =>
          onChange(enabled ? { ...BOOK_ONLY_POLICY } : null)
        }
        disabled={disabled}
      />
      {!value ? (
        inheritDescription ? null : <Muted>{t("Leave off to inherit the branch and organization policy.")}</Muted>
      ) : (
        <>
          <OptionPicker
            label={t("How customers pay when booking online")}
            value={policy.mode}
            disabled={disabled}
            options={options(modes)}
            onChange={(next) => {
              const mode = next as CustomerPaymentPolicy["mode"];
              change({
                mode,
                pay_later_due:
                  mode === "PAY_LATER"
                    ? (policy.pay_later_due ?? "AFTER_BOOKING")
                    : null,
                deposit:
                  mode === "DEPOSIT_REQUIRED"
                    ? (policy.deposit ?? {
                        type: "PERCENT",
                        value: 2500,
                        refund_policy: "FOLLOW_CANCELLATION_POLICY",
                      })
                    : null,
              });
            }}
          />
          <Muted>{t(modes.find(([mode]) => mode === policy.mode)![2])}</Muted>
          {policy.mode === "PAY_LATER" ? (
            <OptionPicker
              label={t("Payment becomes due")}
              disabled={disabled}
              value={policy.pay_later_due ?? "AFTER_BOOKING"}
              options={options([
                ["AFTER_BOOKING", "Immediately after booking"],
                ["BEFORE_APPOINTMENT", "Before the appointment"],
                ["AFTER_COMPLETION", "After service completion"],
              ])}
              onChange={(v) =>
                change({
                  pay_later_due: v as CustomerPaymentPolicy["pay_later_due"],
                })
              }
            />
          ) : null}
          {policy.deposit ? (
            <>
              <OptionPicker
                label={t("Deposit type")}
                value={policy.deposit.type}
                disabled={disabled}
                options={options([
                  ["PERCENT", "Percentage"],
                  ["FIXED", "Fixed amount"],
                ])}
                onChange={(v) =>
                  change({
                    deposit: {
                      ...policy.deposit!,
                      type: v as "PERCENT" | "FIXED",
                      value: 2500,
                    },
                  })
                }
              />
              <NumberField
                label={t(
                  policy.deposit.type === "FIXED"
                    ? "Amount ($)"
                    : "Percentage (%)",
                )}
                value={policy.deposit.value}
                decimal
                disabled={disabled}
                onChange={(value) =>
                  change({ deposit: { ...policy.deposit!, value } })
                }
              />
              <OptionPicker
                label={t("If the booking is cancelled")}
                value={policy.deposit.refund_policy}
                disabled={disabled}
                options={options([
                  ["FOLLOW_CANCELLATION_POLICY", "Follow cancellation policy"],
                  ["REFUNDABLE", "Refundable deposit"],
                  ["NON_REFUNDABLE", "Non-refundable deposit"],
                ])}
                onChange={(v) =>
                  change({
                    deposit: {
                      ...policy.deposit!,
                      refund_policy: v as NonNullable<
                        CustomerPaymentPolicy["deposit"]
                      >["refund_policy"],
                    },
                  })
                }
              />
              <Muted>
                {t(
                  "Any retained deposit is credited toward cancellation or no-show fees.",
                )}
              </Muted>
            </>
          ) : null}
          {["CUSTOMER_CHOICE", "DEPOSIT_REQUIRED", "FULL_PREPAYMENT"].includes(
            policy.mode,
          ) ? (
            <NumberField
              label={t("Checkout hold (minutes)")}
              value={policy.hold_minutes}
              disabled={disabled}
              onChange={(hold_minutes) => change({ hold_minutes })}
            />
          ) : null}
          <OptionPicker
            label={t("Booking guarantee")}
            disabled={disabled}
            value={policy.booking_guarantee ?? "NONE"}
            options={options([
              ["NONE", "No card guarantee"],
              ["CARD_ON_FILE_REQUIRED", "Require a card guarantee"],
            ])}
            onChange={(v) =>
              change({
                booking_guarantee:
                  v as CustomerPaymentPolicy["booking_guarantee"],
              })
            }
          />
          <Muted>
            {t(
              "When a no-show fee applies, the customer must separately authorize a card on file before confirmation. The exact maximum fee and terms are disclosed at booking.",
            )}
          </Muted>
          <ToggleField
            label={t("Allow tips")}
            disabled={disabled}
            value={policy.allow_tips}
            onChange={(allow_tips) => change({ allow_tips })}
          />
        </>
      )}
    </View>
  );
}
