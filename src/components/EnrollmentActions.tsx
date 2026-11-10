import { enrollmentSessionLabel } from "../lib/enrollmentPresentation";
import { SheetPresence } from "./SheetPresence";
import { packRefundCents } from "../lib/enrollmentMoney";
import { useState } from "react";
import { View } from "react-native";
import { usePreferences } from "../lib/preferences";
import { useTheme } from "../design/theme";
import { Card, Button, Label, Muted } from "./ui";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { DateField } from "./DateField";
import { TimeField } from "./TimeField";
import { OptionPicker, CheckField } from "./WorkflowControls";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useDurablePayment } from "../hooks/useDurablePayment";
import { parseUsd } from "../lib/money";
import { useT } from "../lib/i18n";
import type { ClassEnrollment } from "../types/class-enrollment.types";
export function EnrollmentActions({
  enrollment: e,
  compact = false,
  disabled = false,
  onRetry,
}: {
  enrollment: ClassEnrollment;
  compact?: boolean;
  disabled?: boolean;
  onRetry?: () => void;
}) {
  const locale = usePreferences(s => s.locale), {colors, dark} = useTheme();
  const Container = compact ? View : Card;
  const t = useT(),
    action = useWorkspaceAction(["MANAGE_BILLING"]),
    op = useDurablePayment(`enrollment.${e.id}`, "operation_key");
  const [mode, setMode] = useState<string | null>(null),
    [amount, setAmount] = useState(""),
    [method, setMethod] = useState("CASH"),
    [refundMethod, setRefundMethod] = useState("CASH"),
    [reason, setReason] = useState(""),
    [payment, setPayment] = useState(""),
    [session, setSession] = useState(""),
    [visits, setVisits] = useState("1"),
    [confirmed, setConfirmed] = useState(false),
    [cycleEnd, setCycleEnd] = useState(true),
    [override, setOverride] = useState(false),
    [date, setDate] = useState(""),
    [time, setTime] = useState("12:00"),
    [notice, setNotice] = useState("");
  const statusAction = mode !== null && ["PAUSE", "RESUME", "CANCEL", "UNDO_CANCEL"].includes(mode);
  const statusTitle = mode === "PAUSE" ? "Pause enrollment" : mode === "RESUME" ? "Resume enrollment" : mode === "CANCEL" ? "Cancel enrollment" : "Keep enrollment";
  const statusSubmit = mode === "PAUSE" ? "Confirm pause" : mode === "RESUME" ? "Confirm resume" : mode === "CANCEL" ? "Confirm cancellation" : "Keep membership";
  const online =
      !!e.online_collection_active ||
      !!e.stripe_subscription_id?.startsWith("sub_"),
    busy = action.busy || op.busy,
    locked = disabled || busy || action.uncertain,
    base = `/orgs/${action.org.id}/class-enrollments/${e.id}`;
  const rows = e.transactions.filter(
      (p) =>
        p.type === "PAYMENT" &&
        p.settlement_status === "SUCCEEDED" &&
        p.refundable_cents > 0,
    ),
    row = rows.find((p) => p.id === payment);
  const cents = parseUsd(amount),
    n = Number(visits),
    pack = e.billing_mode === "VISIT_PACK",
    due = e.course_refunds_due.find((s) => s.session_id === session);
  // Backend allocates rounded pack prices cumulatively; never invent a different refund split.
  const packCents = pack
    ? packRefundCents(
        e.price_cents,
        e.credits_granted ?? 0,
        e.refunded_visits,
        n,
      )
    : null;
  const refundCents = pack ? packCents : cents;
  const sessionRequired =
    e.billing_mode === "COURSE" && e.course_refunds_due.length > 0;
  const stripeRefund =
    row?.channel === "ONLINE_CHECKOUT" && row?.provider === "STRIPE";
  const deadline = new Date(`${date}T${time}`),
    validDeadline =
      Number.isFinite(deadline.getTime()) &&
      !!e.payment_due_at &&
      deadline > new Date(e.payment_due_at) &&
      deadline <= new Date(e.starts_at);
  const valid =
    mode === "payment"
      ? cents !== null && cents > 0 && cents <= e.balance_cents && (!pack || cents === e.balance_cents)
      : mode === "refund"
        ? !!row &&
          refundCents !== null &&
          refundCents > 0 &&
          refundCents <= row.refundable_cents &&
          (!sessionRequired || (!!due && refundCents <= due.amount_cents)) &&
          (!session || !!due) &&
          reason.trim().length >= 3 &&
          (!pack ||
            (/^\d+$/.test(visits) &&
              n > 0 &&
              n <=
                (e.credits_granted ?? 0) - e.credits_used - e.refunded_visits))
        : mode === "deadline"
          ? validDeadline && reason.trim().length >= 3
          : reason.trim().length >= 3;
  const begin = (m: string) => {
    if (locked) return;
    setNotice("");
    action.clearError();
    setMode(m);
    setReason("");
    setConfirmed(false);
    setPayment("");
    setSession("");
    setVisits("1");
    setRefundMethod("CASH");
    setAmount((e.balance_cents / 100).toFixed(2));
    setCycleEnd(true);
    setOverride(false);
  };
  async function submit() {
    if (locked || !confirmed || !valid) return;
    if (mode === "payment" || mode === "refund") {
      const result = await op.submit(
        base + (mode === "payment" ? "/payments" : "/refunds"),
        mode === "payment"
          ? { amount_cents: cents, method, note: reason.trim() }
          : {
              payment_id: payment,
              amount_cents: refundCents,
              method: stripeRefund ? "CARD" : refundMethod,
              reason: reason.trim(),
              ...(pack ? { refund_visits: n } : {}),
              ...(session ? { refund_session_id: session } : {}),
            },
      );
      setConfirmed(false);
      if (result) {
        setNotice(
          `${t("Payment updated")}${result.settlement_status ? ` · ${t(String(result.settlement_status))}` : ""}`,
        );
        setMode(null);
      }
      return;
    }
    const result = await action.run<unknown>(() =>
      mode === "deadline"
        ? action.api.patch(base + "/payment-deadline", {
            expected_due_at: e.payment_due_at,
            payment_due_at: deadline.toISOString(),
            reason: reason.trim(),
          })
        : action.api.patch(base + "/status", {
            action: mode,
            reason: reason.trim(),
            at_cycle_end: cycleEnd,
            override_commitment: override,
            ...(mode === "RENEW" ? { expected_cycle: e.cycles_billed } : {}),
          }),
    );
    if (result) {
      setNotice(t("Changes saved."));
      setMode(null);
    }
  }
  if (!action.allowed) return null;
  return (
    <Container style={compact ? {gap: 12} : undefined}>
      {disabled ? <Label accessibilityRole="alert">{t("Unable to load. Try again.")}</Label> : null}
      {!compact ? <Label>{t("Enrollment actions")}</Label> : null}
      {notice ? <Label>{notice}</Label> : null}
      <ActionFeedback action={action} />
      {op.error ? <Label accessibilityRole="alert">{op.error}</Label> : null}
      {!op.ready ? (
        <Button label={t("Retry")} onPress={op.restore} disabled={op.busy} />
      ) : null}
      {op.pending ? (
        <>
          <Muted>
            {t(
              "An earlier payment attempt needs confirmation. Retry the same operation.",
            )}
          </Muted>
          <Button
            label={t("Retry the same payment")}
            loading={busy}
            disabled={locked}
            onPress={() =>
              !locked && void op.retry().then((result) => {
                if (result) {
                  setNotice(
                    `${t("Payment updated")}${result.settlement_status ? ` · ${t(String(result.settlement_status))}` : ""}`,
                  );
                  setMode(null);
                }
              })
            }
          />
        </>
      ) : (
        <View style={compact ? {flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8} : {gap: 16}}>
          {!online &&
          !e.course_refund_review_required &&
          e.balance_cents > 0 ? (
            <Button
              variant="outline"
              label={t("Record payment")}
              disabled={locked || !op.ready}
              onPress={() => begin("payment")}
            />
          ) : null}
          {!compact && rows.length ? (
            <Button
              variant="outline"
              label={t("Manage refunds")}
              disabled={locked || !op.ready}
              onPress={() => begin("refund")}
            />
          ) : null}
          {!online &&
          e.billing_mode === "MEMBERSHIP" &&
          ["ACTIVE", "PAST_DUE"].includes(e.status) &&
          e.cycle_ends_at &&
          new Date(e.cycle_ends_at) <= new Date() &&
          !e.cancel_at_cycle_end ? (
            <Button
              variant="outline"
              label={t("Renew cycle")}
              disabled={locked}
              onPress={() => begin("RENEW")}
            />
          ) : null}
          {!e.subscription_change &&
          !["CANCELLED", "COMPLETED"].includes(e.status) ? (
            <>
              {e.cancel_at_cycle_end ? (
                <Button
                  variant="outline"
                  label={t("Keep enrollment")}
              disabled={locked}
                  onPress={() => begin("UNDO_CANCEL")}
                />
              ) : (
                <Button
                  variant="outline"
                  label={t(compact ? "Cancel" : "Cancel enrollment")}
                  disabled={locked}
                  onPress={() => begin("CANCEL")}
                />
              )}
              {!online && ((e.status === "ACTIVE" && !e.cancel_at_cycle_end) || e.status === "PAUSED") ? (
                <Button
                  variant="outline"
                  label={t(e.status === "PAUSED" ? "Resume" : "Pause")}
                  disabled={locked}
                  onPress={() =>
                    begin(e.status === "PAUSED" ? "RESUME" : "PAUSE")
                  }
                />
              ) : null}
            </>
          ) : null}
          {e.billing_mode === "COURSE" &&
          e.status === "PENDING" &&
          e.payment_due_at &&
          new Date(e.payment_due_at) > new Date() &&
          !online ? (
            <Button
              variant="outline"
              label={t("Extend payment deadline")}
              disabled={locked}
              onPress={() => begin("deadline")}
            />
          ) : null}
        </View>
      )}
      {compact && e.transactions.length ? <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8}}>
        {e.transactions.map(transaction => <View key={transaction.id} style={{flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors["surface-soft"]}}>
          <Muted style={{fontSize: 12, lineHeight: 16}}>{transaction.type === "REFUND" ? t("Refund") : transaction.channel === "ONLINE_CHECKOUT" && transaction.provider === "STRIPE" ? "Stripe" : t(transaction.method)} · {new Intl.NumberFormat(locale, {style:"currency",currency:transaction.currency}).format(transaction.amount_cents / 100)}{transaction.type === "REFUND" ? ` · ${t(transaction.settlement_status === "FAILED" ? "Refund failed" : transaction.settlement_status === "SUCCEEDED" ? "Refund completed" : "Refund pending")}` : transaction.settlement_status !== "SUCCEEDED" ? ` · ${t(transaction.settlement_status.toLowerCase())}` : ""}</Muted>
          {rows.some(row => row.id === transaction.id) && (!pack || (e.credits_granted ?? 0) > e.credits_used + e.refunded_visits) ? <Button variant="ghost" label={t("Refund")} disabled={locked || !op.ready || !!op.pending} onPress={() => {
            begin("refund"); setPayment(transaction.id); setRefundMethod(transaction.method); setAmount((transaction.refundable_cents / 100).toFixed(2));
          }} /> : null}
        </View>)}
      </View> : null}
      <SheetPresence>{mode && (!op.pending || op.busy) ? (
        <Sheet
          title={t(
            mode === "payment"
              ? "Record enrollment payment"
              : mode === "refund"
                ? "Refund enrollment payment"
                : mode === "deadline"
                  ? "Extend payment deadline"
                  : statusAction ? statusTitle : mode.replaceAll("_", " "),
          )}
          busy={busy}
          onClose={() => setMode(null)}
        >
          {disabled ? <Label accessibilityRole="alert">{t("Unable to load. Try again.")}</Label> : null}
          {disabled && onRetry ? <Button label={t("Retry")} variant="outline" disabled={busy} onPress={onRetry} /> : null}
          <Muted>{[e.customer?.first_name, e.customer?.last_name].filter(Boolean).join(" ")} · {e.service?.name}</Muted>
          {statusAction ? <Muted>{t("A reason is required and retained in the enrollment audit trail.")}</Muted> : null}
          {mode === "payment" ? (
            <>
              <Muted>
                {t(
                  "Record money already received. This does not charge a card.",
                )}
              </Muted>
              {pack ? <Muted>{t("Visit packs require one full upfront payment.")}</Muted> : null}
              <Field
                editable={!locked}
                label={`${t("Amount")} (${e.currency})`}
                value={amount}
                onChangeText={(v) => {
                  setAmount(v);
                  setConfirmed(false);
                }}
                keyboardType="decimal-pad"
              />
              <OptionPicker
                disabled={locked}
                label={t("Method")}
                value={method}
                onChange={(v) => {
                  setMethod(v);
                  setConfirmed(false);
                }}
                options={["CASH", "CARD", "OTHER"].map((value) => ({
                  value,
                  label: t(value === "CARD" ? "Card recorded manually" : value),
                }))}
              />
            </>
          ) : null}
          {mode === "refund" ? (
            <>
              <OptionPicker
                disabled={locked}
                label={t("Payment")}
                value={payment}
                onChange={(id) => {
                  setPayment(id);
                  setRefundMethod(
                    rows.find((r) => r.id === id)?.method ?? "CASH",
                  );
                  setAmount(
                    (
                      Math.min(
                        rows.find((r) => r.id === id)?.refundable_cents ?? 0,
                        due?.amount_cents ?? Infinity,
                      ) / 100
                    ).toFixed(2),
                  );
                  setConfirmed(false);
                }}
                options={[
                  { value: "", label: t("Select a completed payment") },
                  ...rows.map((r) => ({
                    value: r.id,
                    label: `${(r.amount_cents / 100).toFixed(2)} ${e.currency} · ${t(r.method)}`,
                  })),
                ]}
              />
              <Muted>
                {t(
                  stripeRefund
                    ? "Stripe will return this money to the original payment method."
                    : "Record money already returned outside Dation. This does not move any money.",
                )}
              </Muted>
              {pack ? (
                <Field
                editable={!locked}
                  label={t("Visits to refund")}
                  value={visits}
                  onChangeText={(v) => {
                    setVisits(v);
                    setConfirmed(false);
                  }}
                  keyboardType="number-pad"
                />
              ) : e.course_refunds_due.length ? (
                <OptionPicker
                disabled={locked}
                  label={t("Cancelled session")}
                  value={session}
                  onChange={(id) => {
                    setSession(id);
                    const dueAmount = e.course_refunds_due.find(
                      (s) => s.session_id === id,
                    )?.amount_cents;
                    setAmount(
                      (
                        Math.min(
                          row?.refundable_cents ?? 0,
                          dueAmount ?? Infinity,
                        ) / 100
                      ).toFixed(2),
                    );
                    setConfirmed(false);
                  }}
                  options={[
                    { value: "", label: t("Select a cancelled session") },
                    ...e.course_refunds_due.map((s) => ({
                      value: s.session_id,
                      label: `${enrollmentSessionLabel(e, s.session_id, locale)} · ${(s.amount_cents / 100).toFixed(2)} ${e.currency}`,
                    })),
                  ]}
                />
              ) : null}
              {!pack ? (
                <Field
                editable={!locked}
                  label={`${t("Refund amount")} (${e.currency})`}
                  value={amount}
                  onChangeText={(v) => {
                    setAmount(v);
                    setConfirmed(false);
                  }}
                  keyboardType="decimal-pad"
                />
              ) : (
                <Label>
                  {t("Refund amount")}: {((refundCents ?? 0) / 100).toFixed(2)}{" "}
                  {e.currency}
                </Label>
              )}
            </>
          ) : null}
          {mode === "refund" && row && !stripeRefund ? (
            <OptionPicker
                disabled={locked}
              label={t("Refund method")}
              value={refundMethod}
              onChange={(v) => {
                setRefundMethod(v);
                setConfirmed(false);
              }}
              options={["CASH", "CARD", "OTHER"].map((value) => ({
                value,
                label: t(value === "CARD" ? "Card recorded manually" : value),
              }))}
            />
          ) : null}
          {mode === "deadline" ? (
            <>
              <Muted>{Intl.DateTimeFormat().resolvedOptions().timeZone}</Muted>
              <DateField
                disabled={locked}
                label={t("Date")}
                value={date}
                onChange={(v) => {
                  setDate(v);
                  setConfirmed(false);
                }}
              />
              <TimeField
                disabled={locked}
                label={t("Time")}
                value={time}
                onChange={(v) => {
                  setTime(v);
                  setConfirmed(false);
                }}
              />
            </>
          ) : null}
          {mode === "CANCEL" && e.billing_mode === "MEMBERSHIP" ? (
            <>
              <Card style={{ backgroundColor: colors["surface-muted"] }}>
              <CheckField
                disabled={locked}
                label={t("Cancel at cycle end")}
                value={cycleEnd}
                onChange={(v) => {
                  setCycleEnd(v);
                  setConfirmed(false);
                }}
              />
              <Muted>{t("Keep access through the already billed period. Turning this off cancels immediately and may require a commitment override.")}</Muted>
              </Card>
              <Card style={{ borderColor: dark ? "#78350f" : "#fcd34d", backgroundColor: dark ? "rgba(69, 26, 3, 0.3)" : "#fffbeb" }}>
              <CheckField
                disabled={locked}
                label={t("Override minimum commitment if active")}
                value={override}
                onChange={(v) => {
                  setOverride(v);
                  setConfirmed(false);
                }}
              />
              <Label style={{ color: dark ? "#fde68a" : "#78350f" }}>{t("Use only when the business has approved early termination. The reason below is retained.")}</Label>
              </Card>
            </>
          ) : null}
          {statusAction ? <Muted>{t("Paused or past-due enrollments keep reserved seats and credits, but attendance is blocked. Cancellation releases future reservations when it takes effect. Refunds must be handled separately.")}</Muted> : null}
          <Field
                editable={!locked}
            label={t(mode === "payment" ? "Note" : "Reason")}
            value={reason}
            onChangeText={(v) => {
              setReason(v);
              setConfirmed(false);
            }}
            required={mode !== "payment"}
            placeholder={mode === "payment" ? t("Receipt or reconciliation note") : mode === "refund" ? t("Why is this payment being refunded?") : statusAction ? t("Reason for this status change") : undefined}
            maxLength={500}
          />
          <CheckField
                disabled={locked}
            label={t("I confirm the details above.")}
            value={confirmed}
            onChange={setConfirmed}
          />
          <ActionFeedback action={action} />
          {op.error ? (
            <Label accessibilityRole="alert">{op.error}</Label>
          ) : null}
          <View style={{ flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: 8 }}>
          <Button label={t(statusAction ? "Keep enrollment" : "Cancel")} variant="secondary" disabled={busy} onPress={() => { if (!busy) setMode(null); }} />
          <Button
            label={t(mode === "payment" ? "Record payment" : mode === "refund" ? (stripeRefund ? "Refund through Stripe" : "Record refund") : mode === "deadline" ? "Save changes" : statusAction ? statusSubmit : "Confirm")}
            loading={busy}
            disabled={locked || !valid || !confirmed}
            onPress={() => void submit()}
          />
          </View>
        </Sheet>
      ) : null}</SheetPresence>
    </Container>
  );
}
