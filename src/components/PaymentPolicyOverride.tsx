import { SheetPresence } from "./SheetPresence";
import { useState } from "react";
import { useOrganization, permits } from "../lib/organizations";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useT } from "../lib/i18n";
import { parseUsd } from "../lib/money";
import { Card, Label, Muted, Button } from "./ui";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { ActionFeedback } from "./ActionFeedback";
import {
  BOOK_ONLY_POLICY,
  type CustomerPaymentPolicy,
} from "../types/customer-payment-policy.types";
const modes = [
  ["BOOK_ONLY", "Book without online payment"],
  ["CUSTOMER_CHOICE", "Let customers choose"],
  ["PAY_LATER", "Book now, payment due later"],
  ["DEPOSIT_REQUIRED", "Require a deposit"],
  ["FULL_PREPAYMENT", "Require full payment"],
];
export function PaymentPolicyOverride({
  value,
  url,
  permission,
  wide = false,
  publicBooking,
}: {
  value: CustomerPaymentPolicy | null;
  url: string;
  permission: string;
  wide?: boolean;
  publicBooking?: boolean | null;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [open, setOpen] = useState(false);
  return (
    <Card>
      <Label>{t("Customer payment policy")}</Label>
      <Muted>
        {t(
          value
            ? (modes.find((m) => m[0] === value.mode)?.[1] ?? value.mode)
            : "Inherit parent policy",
        )}
      </Muted>
      {value?.booking_guarantee === "CARD_ON_FILE_REQUIRED" ? (
        <Muted>{t("Require a card guarantee")}</Muted>
      ) : null}
      {permits(org, [permission], wide) && (org.branch_scope === null || !url.includes("/branches/") || org.branch_scope.includes(url.split("/branches/")[1].split("/")[0])) ? (
        <Button
          variant="outline"
          label={t("Edit payment policy")}
          onPress={() => setOpen(true)}
        />
      ) : null}
      <SheetPresence>{open ? (
        <Editor
          value={value}
          url={url}
          permission={permission}
          wide={wide}
          publicBooking={publicBooking}
          onClose={() => setOpen(false)}
        />
      ) : null}</SheetPresence>
    </Card>
  );
}
function Editor({
  value,
  url,
  permission,
  wide,
  publicBooking,
  onClose,
}: {
  value: CustomerPaymentPolicy | null;
  url: string;
  permission: string;
  wide: boolean;
  publicBooking?: boolean | null;
  onClose: () => void;
}) {
  const t = useT(),
    action = useWorkspaceAction([permission], wide),
    [custom, setCustom] = useState(!!value),
    [policy, setPolicy] = useState(value ?? BOOK_ONLY_POLICY),
    [amount, setAmount] = useState(
      ((value?.deposit?.value ?? 2500) / 100).toFixed(2),
    ),
    [hold, setHold] = useState(String(value?.hold_minutes ?? 35)),
    [publicMode, setPublicMode] = useState(
      publicBooking == null ? "inherit" : String(publicBooking),
    ),
    [confirmed, setConfirmed] = useState(false),
    locked = action.busy || action.uncertain;
  const change = (next: CustomerPaymentPolicy) => {
      setPolicy(next);
      setConfirmed(false);
    },
    decimal = parseUsd(amount),
    valid =
      !custom ||
      (Number.isInteger(Number(hold)) &&
        Number(hold) >= 35 &&
        Number(hold) <= 60 &&
        (policy.mode !== "DEPOSIT_REQUIRED" ||
          (decimal !== null &&
            decimal > 0 &&
            (policy.deposit?.type !== "PERCENT" || decimal <= 10000))));
  return (
    <Sheet
      title={t("Customer payment policy")}
      busy={action.busy}
      onClose={onClose}
    >
      {publicBooking !== undefined ? (
        <OptionPicker
          label={t("Public booking")}
          value={publicMode}
          disabled={locked}
          onChange={(v) => {
            setPublicMode(v);
            setConfirmed(false);
          }}
          options={[
            { value: "inherit", label: t("Inherit") },
            { value: "true", label: t("Enabled") },
            { value: "false", label: t("Disabled") },
          ]}
        />
      ) : null}
      <CheckField
        label={t("Override parent payment policy")}
        value={custom}
        onChange={(v) => {
          setCustom(v);
          setConfirmed(false);
        }}
        disabled={locked}
      />
      {custom ? (
        <>
          <OptionPicker
            label={t("How customers pay when booking online")}
            value={policy.mode}
            disabled={locked}
            options={modes.map(([value, label]) => ({
              value,
              label: t(label),
            }))}
            onChange={(v) => {
              const mode = v as CustomerPaymentPolicy["mode"];
              change({
                ...policy,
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
          {policy.mode === "PAY_LATER" ? (
            <OptionPicker
              label={t("Payment becomes due")}
              value={policy.pay_later_due ?? "AFTER_BOOKING"}
              onChange={(v) =>
                change({
                  ...policy,
                  pay_later_due: v as CustomerPaymentPolicy["pay_later_due"],
                })
              }
              disabled={locked}
              options={[
                ["AFTER_BOOKING", "Immediately after booking"],
                ["BEFORE_APPOINTMENT", "Before the appointment"],
                ["AFTER_COMPLETION", "After service completion"],
              ].map(([value, label]) => ({ value, label: t(label) }))}
            />
          ) : null}
          {policy.deposit ? (
            <>
              <OptionPicker
                label={t("Deposit type")}
                value={policy.deposit.type}
                disabled={locked}
                options={[
                  { value: "FIXED", label: t("Fixed amount") },
                  { value: "PERCENT", label: t("Percentage") },
                ]}
                onChange={(v) =>
                  change({
                    ...policy,
                    deposit: {
                      ...policy.deposit!,
                      type: v as "FIXED" | "PERCENT",
                    },
                  })
                }
              />
              <Field
                label={t(
                  policy.deposit.type === "FIXED"
                    ? "Amount ($)"
                    : "Percentage (%)",
                )}
                value={amount}
                keyboardType="decimal-pad"
                editable={!locked}
                onChangeText={(v) => {
                  setAmount(v);
                  setConfirmed(false);
                }}
              />
              <OptionPicker
                label={t("If the booking is cancelled")}
                value={policy.deposit.refund_policy}
                onChange={(v) =>
                  change({
                    ...policy,
                    deposit: {
                      ...policy.deposit!,
                      refund_policy: v as NonNullable<
                        CustomerPaymentPolicy["deposit"]
                      >["refund_policy"],
                    },
                  })
                }
                disabled={locked}
                options={[
                  ["FOLLOW_CANCELLATION_POLICY", "Follow cancellation policy"],
                  ["REFUNDABLE", "Refundable deposit"],
                  ["NON_REFUNDABLE", "Non-refundable deposit"],
                ].map(([value, label]) => ({ value, label: t(label) }))}
              />
            </>
          ) : null}
          <Field
            label={t("Checkout hold (minutes)")}
            value={hold}
            keyboardType="number-pad"
            editable={!locked}
            onChangeText={(v) => {
              setHold(v);
              setConfirmed(false);
            }}
          />
          <OptionPicker
            label={t("Booking guarantee")}
            value={policy.booking_guarantee ?? "NONE"}
            disabled={locked}
            onChange={(v) =>
              change({
                ...policy,
                booking_guarantee:
                  v as CustomerPaymentPolicy["booking_guarantee"],
              })
            }
            options={[
              { value: "NONE", label: t("No card guarantee") },
              {
                value: "CARD_ON_FILE_REQUIRED",
                label: t("Require a card guarantee"),
              },
            ]}
          />
          <Muted>
            {t(
              "When a no-show fee applies, the customer must separately authorize a card on file before confirmation. The exact maximum fee and terms are disclosed at booking.",
            )}
          </Muted>
          <CheckField
            label={t("Allow tips")}
            value={policy.allow_tips}
            disabled={locked}
            onChange={(v) => change({ ...policy, allow_tips: v })}
          />
        </>
      ) : null}
      <CheckField
        label={t("I confirm the details above.")}
        value={confirmed}
        onChange={setConfirmed}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button
        label={t("Save changes")}
        loading={action.busy}
        disabled={locked || !confirmed || !valid}
        onPress={() =>
          void action
            .run(() =>
              action.api.patch(url, {
                customer_payment_policy_override: custom
                  ? {
                      ...policy,
                      hold_minutes: Number(hold),
                      deposit: policy.deposit
                        ? { ...policy.deposit, value: decimal }
                        : null,
                    }
                  : null,
                ...(publicBooking !== undefined
                  ? {
                      public_booking_enabled_override:
                        publicMode === "inherit" ? null : publicMode === "true",
                    }
                  : {}),
              }),
            )
            .then((r) => {
              if (r) onClose();
            })
        }
      />
    </Sheet>
  );
}
