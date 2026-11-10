import { refundValidation } from "../lib/refundValidation";
import { useTheme } from "../design/theme";
import { CardBrandIcon } from "./CardBrandIcon";
import { View } from "react-native";
import { cashCollection } from "../lib/cashCollection";
import { SheetPresence } from "./SheetPresence";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, Label, Muted, Button } from "./ui";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { OptionPicker, CheckField } from "./WorkflowControls";
import { useDurablePayment } from "../hooks/useDurablePayment";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { parseUsd } from "../lib/money";
import type { BookingDetail } from "../types/booking.types";
import type {
  BookingPaymentLedger,
  BookingPaymentLedgerRow,
  SavedCardChargePreview,
} from "../types/booking-payment.types";
export function BookingFinancialActions({
  booking,
  disabled,
  onBusyChange,
  compact = false,
}: {
  booking: BookingDetail;
  compact?: boolean;
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const { colors } = useTheme();
  const userId = useSession(s => s.user?.id);
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [mode, setMode] = useState<"charge" | "refund" | null>(null),
    [selectedTarget, setTarget] = useState<BookingPaymentLedgerRow | null>(null),
    [card, setCard] = useState(
      booking.customer?.cards?.find((c) => c.is_default)?.id ??
        booking.customer?.cards?.[0]?.id ??
        "",
    ),
    [amount, setAmount] = useState(""),
    [tip, setTip] = useState("0"),
    [reason, setReason] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [notice, setNotice] = useState("");
  const [confirmedChargeVersion, setConfirmedChargeVersion] = useState("");
  const operation = useDurablePayment(
    `booking.${booking.id}.financial`,
    "idempotency_key",
  );
  const prefix = `/orgs/${org.id}/bookings/${booking.id}`,
    allowed = permits(org, ["MANAGE_BILLING"]);
  const ledger = useQuery({
    queryKey: ["org", org.id, userId, "payment-ledger", booking.id],
    queryFn: async ({ signal }) =>
      (await api.get<BookingPaymentLedger>(prefix + "/payments", { signal }))
        .data,
    enabled: allowed,
  });
  const preview = useQuery({
    queryKey: ["org", org.id, "card-charge-preview", booking.id, card],
    queryFn: async () =>
      (
        await api.post<SavedCardChargePreview>(
          prefix + "/charge-saved-card/preview",
          { card_id: card },
        )
      ).data,
    enabled: allowed && mode === "charge" && !!card && !operation.pending,
    staleTime: 0,
    retry: false,
  });
  const chargeVersion = JSON.stringify([card, preview.data?.subtotal_cents, preview.data?.tax_cents, preview.data?.tip_cents, preview.data?.customer_fee_cents, preview.data?.total_cents]);
  const chargeConfirmed = confirmed && confirmedChargeVersion === chargeVersion;
  useEffect(() => {
    onBusyChange(!!mode || operation.busy || !!operation.pending);
    return () => onBusyChange(false);
  }, [mode, operation.busy, operation.pending, onBusyChange]);
  const money = (v: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: booking.currency,
    }).format(v / 100);
  const ledgerBlocked = !!ledger.error || ledger.isFetching || !ledger.data;
  const formBlocked = disabled || operation.busy || !operation.ready || ledgerBlocked;
  const refundable = (ledger.error ? [] : ledger.data?.items ?? []).filter(
    (p) =>
      p.type === "PAYMENT" &&
      p.settlement_status === "SUCCEEDED" &&
      (p.refundable_amount_cents ?? 0) > 0 &&
      !p.tax_reconciliation_pending &&
      !p.refund_in_progress,
  );
  const target = refundable.find(row => row.id === selectedTarget?.id) ?? null;
  const cents = parseUsd(amount),
    tipCents = parseUsd(tip || "0");
  const refundError = target ? refundValidation(cents, tipCents, target.refundable_amount_cents ?? 0, target.refundable_tip_cents ?? 0) : null;
  const validRefund = !!target && !refundError && reason.trim().length > 0;
  async function done(result: Record<string, unknown> | undefined) {
    if (!result) {
      setConfirmed(false);
      if (mode === "charge") await preview.refetch();
      return;
    }
    const refund = result.refund as { settlement_status?: string } | undefined;
    setNotice(
      refund?.settlement_status
        ? `${t("Refund")}: ${t(refund.settlement_status)}`
        : mode === "charge"
          ? t("Card charged")
          : t("Payment updated"),
    );
    setMode(null);
    setTarget(null);
    setConfirmed(false);
    await ledger.refetch();
  }
  const collection = cashCollection(booking, ledger.error ? undefined : ledger.data);
  const status = collection.allocation === "SERVICE" ? ledger.data?.summary?.paymentStatus : ledger.data?.cancellation_fee_summary?.paymentStatus;
  const owesBalance = collection.collectible && (collection.remaining ?? 0) > 0 && (status === "UNPAID" || status === "PARTIALLY_PAID");
  const canCharge = owesBalance && !!booking.customer?.cards?.length;
  const Container = compact ? View : Card;
  if (!allowed) return null;
  if (!mode && operation.ready && !operation.pending && !operation.error && !notice && !ledger.error && !owesBalance && !refundable.length) return null;
  return (
    <Container style={{ gap: 12 }}>
      {!compact ? <Label>{t("Cards and refunds")}</Label> : null}
      {notice ? <Label>{notice}</Label> : null}
      {operation.error ? (
        <Label accessibilityRole="alert">{operation.error}</Label>
      ) : null}
      {!operation.ready ? (
        <Button
          label={t("Retry")}
          onPress={operation.restore}
          disabled={operation.busy}
        />
      ) : null}
      {operation.pending ? (
        <>
          <Muted>
            {t(
              "An earlier payment attempt needs confirmation. Retrying uses the same operation and cannot create a second payment.",
            )}
          </Muted>
          <Button
            label={t("Retry the same payment")}
            loading={operation.busy}
            disabled={disabled}
            onPress={() => void operation.retry().then(done)}
          />
        </>
      ) : (
        <>
          {canCharge ? <Button
            variant="outline"
            label={t("Charge saved card")}
            disabled={
              formBlocked || !booking.customer?.cards?.length
            }
            onPress={() => {
              if (formBlocked) return;
              if (operation.error) operation.restore();
              setMode("charge");
              setConfirmed(false);
            }}
          /> : null}
          {owesBalance && !booking.customer?.cards?.length ? (
            <Muted>
              {t(
                "No card is authorized for saved-card charges. Ask the customer to save or re-authorize a card, or send a payment link.",
              )}
            </Muted>
          ) : null}
          {refundable.length ? <Button
            variant="outline"
            label={t("Manage refunds")}
            disabled={
              formBlocked ||
              !refundable.length
            }
            onPress={() => {
              if (formBlocked) return;
              if (operation.error) operation.restore();
              setMode("refund");
              setTarget(null);
              setConfirmed(false);
            }}
          /> : null}
        </>
      )}
      {ledger.error ? (
        <>
          <Label>
            {errorText(ledger.error, t("Unable to load. Try again."))}
          </Label>
          <Button label={t("Refresh")} onPress={() => void ledger.refetch()} />
        </>
      ) : null}
      <SheetPresence>{mode && !operation.pending ? (
        <Sheet
          title={t(mode === "charge" ? "Charge saved card" : "Manage refunds")}
          busy={operation.busy}
          onClose={() => { if (!operation.busy) setMode(null); }}
        >
          {operation.error ? (
            <Label accessibilityRole="alert">{operation.error}</Label>
          ) : null}
          {ledger.error ? <View style={{gap:12}}><Label accessibilityRole="alert" style={{color:colors.danger}}>{errorText(ledger.error, t("Unable to load. Try again."))}</Label><Button label={t("Refresh")} disabled={operation.busy || ledger.isFetching} loading={ledger.isFetching} onPress={() => void ledger.refetch()} /></View> : null}
          {mode === "charge" ? (
            <>
              <OptionPicker
                disabled={formBlocked}
                label={t("Card to charge")}
                value={card}
                onChange={(v) => {
                  setCard(v);
                  setConfirmed(false);
                }}
                options={(booking.customer?.cards ?? []).map((c) => ({
                  value: c.id,
                  label: `${c.card_brand} •••• ${c.card_last4}`,
                  leading: <CardBrandIcon brand={c.card_brand} />,
                }))}
              />
              {preview.error ? (
                <>
                  <Label accessibilityRole="alert">
                    {errorText(preview.error, t("Unable to load. Try again."))}
                  </Label>
                  <Button
                    label={t("Refresh")}
                    onPress={() => void preview.refetch()}
                  />
                </>
              ) : preview.data ? (
                <>
                  <Label>
                    {t("Subtotal")}: {money(preview.data.subtotal_cents)}
                  </Label>
                  <Label>
                    {t("Tax")}: {money(preview.data.tax_cents)}
                  </Label>
                  <Label>
                    {t("Tip")}: {money(preview.data.tip_cents)}
                  </Label>
                  <Label>
                    {t("Booking fee")}: {money(preview.data.customer_fee_cents)}
                  </Label>
                  <Label>
                    {t("Total to charge")}: {money(preview.data.total_cents)}
                  </Label>
                </>
              ) : (
                <Muted>{t("Calculating the exact charge…")}</Muted>
              )}
              <CheckField
                label={t("I confirm this charge to the selected saved card.")}
                value={chargeConfirmed}
                disabled={formBlocked || preview.isFetching || !!preview.error}
                onChange={(value) => { setConfirmed(value); setConfirmedChargeVersion(value ? chargeVersion : ""); }}
              />
              <Button
                label={t("Charge card")}
                disabled={
                  formBlocked ||
                  !chargeConfirmed ||
                  preview.isFetching ||
                  !!preview.error ||
                  !preview.data ||
                  preview.data.total_cents <= 0
                }
                loading={operation.busy}
                onPress={() => {
                  if (formBlocked || !chargeConfirmed || preview.isFetching || preview.error || !preview.data || preview.data.total_cents <= 0) return;
                  void operation
                    .submit(prefix + "/charge-saved-card", {
                      card_id: card,
                      expected_total_cents: preview.data!.total_cents,
                    })
                    .then(done);
                }}
              />
            </>
          ) : (
            <>
              <OptionPicker
                disabled={formBlocked}
                label={t("Payment")}
                value={target?.id ?? ""}
                onChange={(id) => {
                  const p = refundable.find((p) => p.id === id);
                  if (!p) {
                    setTarget(null);
                    setConfirmed(false);
                    return;
                  }
                  setTarget(p);
                  setAmount(
                    ((p.refundable_amount_cents ?? 0) / 100).toFixed(2),
                  );
                  setTip(((p.refundable_tip_cents ?? 0) / 100).toFixed(2));
                  setConfirmed(false);
                }}
                options={[
                  { value: "", label: t("Select a completed payment") },
                  ...refundable.map((p) => ({
                    value: p.id,
                    label: `${money(p.amount_cents)} · ${t(p.method)} · ${new Date(p.created_at).toLocaleDateString(locale)}`,
                  })),
                ]}
              />
              {target ? (
                <>
                  <Muted>
                    {t(
                      target.provider === "STRIPE"
                        ? "Stripe will return this money to the original payment method. Proportional booking fees are returned automatically."
                        : "Record money already returned outside Dation. This does not move any money.",
                    )}
                  </Muted>
                  <Field
                    label={t("Booking and tip refund")}
                    value={amount}
                    onChangeText={(v) => {
                      setAmount(v);
                      setConfirmed(false);
                    }}
                    editable={!formBlocked}
                    keyboardType="decimal-pad"
                  />
                  <Muted>{t(
                    target.provider === "STRIPE"
                      ? "Enter the service, tax, and tip amount. The proportional Dation booking fee is returned automatically. Up to {{amount}} remains refundable here."
                      : "Enter the amount you already returned to the customer. Dation will update the balance and receipt, but it will not contact an external processor or move money. Up to {{amount}} can be recorded.",
                    { amount: money(target.refundable_amount_cents ?? 0) },
                  )}</Muted>
                  <Field
                    label={t("Tip included in total")}
                    value={tip}
                    onChangeText={(v) => {
                      setTip(v);
                      setConfirmed(false);
                    }}
                    editable={!formBlocked}
                    keyboardType="decimal-pad"
                  />
                  <Muted>{t("For a tip-only refund, enter the same value in both fields. Up to {{amount}} of tip remains refundable.", { amount: money(target.refundable_tip_cents ?? 0) })}</Muted>
                  {refundError ? <Label accessibilityRole="alert" style={{ color: colors.danger }}>{t(refundError.key, refundError.limit === undefined ? undefined : { amount: money(refundError.limit) })}</Label> : null}
                  <Field
                    label={t("Refund reason")}
                    value={reason}
                    onChangeText={(v) => {
                      setReason(v);
                      setConfirmed(false);
                    }}
                    editable={!formBlocked}
                    maxLength={500}
                  />
                  <CheckField
                    label={t(
                      target.provider === "STRIPE"
                        ? "I confirm this refund."
                        : "I have already returned this money to the customer.",
                    )}
                    value={confirmed}
                    disabled={formBlocked}
                    onChange={setConfirmed}
                  />
                  <Button
                    variant="danger"
                    label={t(
                      target.provider === "STRIPE"
                        ? "Issue refund"
                        : "Record refund",
                    )}
                    disabled={formBlocked || !confirmed || !validRefund}
                    loading={operation.busy}
                    onPress={() => {
                      if (formBlocked || !confirmed || !validRefund || !target) return;
                      void operation
                        .submit(prefix + `/payments/${target.id}/refund`, {
                          amount_cents: cents,
                          tip_cents: tipCents,
                          reason: reason.trim(),
                        })
                        .then(done);
                    }}
                  />
                </>
              ) : null}
            </>
          )}
        </Sheet>
      ) : null}</SheetPresence>
    </Container>
  );
}
