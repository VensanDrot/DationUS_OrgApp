import { TerminalPanel } from "./terminal/TerminalPanel";
import { BookingPaymentSummary } from "./bookings/BookingPaymentSummary";
import { SheetPresence } from "./SheetPresence";
import { BookingFinancialActions } from "./BookingFinancialActions";
import type { BookingDetail, Booking } from "../types/booking.types";
import { showSuccess } from "../lib/toast";
import { StatusBadge } from "./StatusBadge";
import { LoadingState } from "./LoadingState";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { HandCoins, Link2, RefreshCw, ReceiptText } from "lucide-react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { Sheet } from "./Sheet";
import { BackButton } from "./ListControls";
import { PageHeader, EmptyState } from "./PageElements";
import { OptionPicker } from "./WorkflowControls";
import { useTheme, fonts } from "../design/theme";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { translate, useT } from "../lib/i18n";
import { cashCollection } from "../lib/cashCollection";
import {
  initialManualPayment,
  manualPaymentPreview,
  isManualPaymentBody,
  paymentRecordRejected,
  type ManualPaymentBody,
} from "../lib/manualPayment";
import type { BookingPaymentLedger } from "../types/booking-payment.types";
type Operation = {
  idempotency_key: string;
  status: "PENDING" | "NEEDS_REVIEW" | "COMPLETED";
  request_payload: ManualPaymentBody;
  error_message?: string;
};
export function Payments({
  id,
  worker = false,
  booking,
  paymentLink,
  onRefreshBooking,
  bookingError,
  bookingRefreshing = false,
  onBack,
  initialAction,
  embedded = false,
  onRevealAction,
}: {
  id: string;
  embedded?: boolean;
  onRevealAction?: (target: View) => void;
  worker?: boolean;
  booking: Booking;
  onRefreshBooking?: () => void;
  bookingError?: string;
  bookingRefreshing?: boolean;
  onBack: () => void;
  initialAction?: string;
  paymentLink?: (
    manualBusy: boolean,
    onLinkBusy: (busy: boolean) => void,
    onCollectionBlocked: (blocked: boolean) => void,
  ) => ReactNode;
}) {
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme();
  const access = useOrganization(),
    org = (worker ? access.workerOrganization : access.organization)!;
  const user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const scope = worker ? "worker" : "org";
  const prefix = `/${worker ? "worker" : "orgs"}/${org.id}/bookings/${encodeURIComponent(id)}`;
  const canRecord = worker
    ? access.workerOrganization!.permissions.includes("RECORD_OWN_PAYMENT")
    : permits(access.organization!, ["RECORD_PAYMENT"]);
  const [draft, setDraft] = useState({ ...initialManualPayment });
  const [tab, setTab] = useState<"history" | "record" | "request">(
    initialAction === "record" && canRecord
      ? "record"
      : initialAction === "request" && paymentLink
        ? "request"
        : "history",
  );
  const [scrollTarget, setScrollTarget] = useState<{ y: number; key: number }>();
  const actionTop = useRef<number | null>(null);
  const actionView = useRef<View>(null);
  const revealAfterLayout = useRef(false);
  const revealAction = () => {
    if (embedded) {
      if (actionView.current) onRevealAction?.(actionView.current);
      return;
    }
    if (actionTop.current === null) return;
    setScrollTarget((previous) => ({
      y: Math.max(0, actionTop.current! - 12),
      key: (previous?.key ?? 0) + 1,
    }));
  };
  const selectAction = (next: "record" | "request") => {
    if (busy || linkBusy || financialBusy || terminalBusy) return;
    revealAfterLayout.current = tab !== next;
    setTab(next);
    revealAction();
  };
  const [pending, setPending] = useState<ManualPaymentBody | null>(null);
  const [confirmation, setConfirmation] = useState<ManualPaymentBody | null>(
    null,
  );
  const [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [linkBusy, setLinkBusy] = useState(false);
  const [financialBusy, setFinancialBusy] = useState(false);
  const [terminalBusy, setTerminalBusy] = useState(false);
  const [collectionBlocked, setCollectionBlocked] = useState(!!paymentLink);
  const [message, setMessage] = useState(""),
    [restoreAttempt, setRestoreAttempt] = useState(0);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const workerId = access.workerOrganization?.worker_id;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const current = () => {
    if (!mounted.current || useSession.getState().user?.id !== user.id)
      return false;
    const state = useOrganization.getState();
    if (worker) {
      const selected = state.workerOrganization;
      return (
        state.mode === "worker" && selected?.id === org.id &&
        selected.worker_id === workerId &&
        selected.permissions.includes("RECORD_OWN_PAYMENT") &&
        selected.branches.some((branch) => branch.id === booking.branch_id)
      );
    }
    const selected = state.organization;
    return (
      state.mode === "management" && selected?.id === org.id &&
      permits(selected, ["RECORD_PAYMENT"]) &&
      (selected.branch_scope === null || selected.branch_scope.includes(booking.branch_id))
    );
  };
  useUnsavedChanges(
    !pending && JSON.stringify(draft) !== JSON.stringify(initialManualPayment)
      ? JSON.stringify(draft)
      : null,
    busy || linkBusy || financialBusy || terminalBusy,
  );
  // Preserve the old cash storage key so outstanding attempts survive this upgrade.
  const storageKey = `dation.cash.${scope}.${user.id}.${org.id}.${id}`;
  const ledger = useQuery({
    queryKey: [scope, org.id, user.id, "payment-ledger", id],
    queryFn: async ({ signal }) =>
      (await api.get<BookingPaymentLedger>(prefix + "/payments", { signal }))
        .data,
  });
  const operations = useQuery({
    queryKey: [scope, org.id, user.id, "payment-operations", id],
    queryFn: async ({ signal }) =>
      (await api.get<Operation[]>(prefix + "/payment-operations", { signal }))
        .data,
    enabled: canRecord,
    retry: false,
  });
  useEffect(() => {
    let active = true;
    void SecureStore.getItemAsync(storageKey)
      .then((value) => {
        const restored: unknown = value ? JSON.parse(value) : null;
        if (restored !== null && !isManualPaymentBody(restored))
          throw new Error("Invalid payment recovery data");
        if (active) {
          setPending(restored);
          setReady(true);
          if (restored) setTab("record");
        }
      })
      .catch(() => {
        if (active)
          setMessage(translate("Unable to restore payment. Try again."));
      });
    return () => {
      active = false;
    };
  }, [storageKey, restoreAttempt]);
  const money = (c: number, currency = booking.currency) =>
    new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      c / 100,
    );
  async function record(body: ManualPaymentBody) {
    if (inFlight.current || linkBusy || financialBusy || terminalBusy || !current()) return;
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    let recorded = false;
    try {
      await SecureStore.setItemAsync(storageKey, JSON.stringify(body));
      // A new session can start while native storage is pending. Never submit
      // the old actor's payment using that session; retain its recovery key.
      if (!current()) return;
      setPending(body);
      await api.post(prefix + "/payments", body);
      recorded = true;
      if (!current()) return;
      await api.post(
        prefix + `/payment-operations/${body.idempotency_key}/acknowledge`,
        {},
      );
      if (!current()) return;
      await SecureStore.deleteItemAsync(storageKey);
      if (!current()) return;
      setPending(null);
      setDraft({ ...initialManualPayment });
      setMessage(t("Payment recorded."));
      showSuccess("Payment recorded.", org.id);
      setTab("history");
      await cache.invalidateQueries({ queryKey: [scope, org.id] });
      if (current()) onRefreshBooking?.();
    } catch (e) {
      if (!current()) return;
      if (!recorded && paymentRecordRejected(e)) {
        try {
          await SecureStore.deleteItemAsync(storageKey);
          if (!current()) return;
          setPending(null);
        } catch {
          /* Keep recovery if storage cannot be cleared. */
        }
      }
      setMessage(
        errorText(
          e,
          t("Payment could not be confirmed. Retry the same payment."),
        ),
      );
      void operations.refetch();
      void ledger.refetch();
    } finally {
      if (mounted.current) setBusy(false);
      inFlight.current = false;
    }
  }
  async function acknowledge(op: Operation) {
    if (inFlight.current || linkBusy || financialBusy || terminalBusy || !current()) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await api.post(
        prefix + `/payment-operations/${op.idempotency_key}/acknowledge`,
        {},
      );
      if (!current()) return;
      if (pending?.idempotency_key === op.idempotency_key) {
        await SecureStore.deleteItemAsync(storageKey);
        if (!current()) return;
        setPending(null);
        setDraft({ ...initialManualPayment });
      }
      await operations.refetch();
      if (!current()) return;
      await ledger.refetch();
      if (current()) onRefreshBooking?.();
    } catch (e) {
      if (current()) setMessage(errorText(e, t("Unable to save. Try again.")));
    } finally {
      if (mounted.current) setBusy(false);
      inFlight.current = false;
    }
  }
  const { allocation, remaining, collectible, tipsAllowed } = cashCollection(
    booking,
    ledger.data,
  );
  const summary =
    allocation === "SERVICE"
      ? ledger.data?.summary
      : ledger.data?.cancellation_fee_summary;
  const requiresReason = summary?.paymentStatus === "REFUNDED";
  const preview = manualPaymentPreview(
    draft,
    remaining,
    tipsAllowed,
    requiresReason,
  );
  const unresolved = !!operations.data?.length;
  const disabled =
    busy ||
    linkBusy ||
    financialBusy ||
    terminalBusy ||
    !ready ||
    !!bookingError ||
    bookingRefreshing ||
    !collectible ||
    remaining === null ||
    operations.isPending ||
    !!operations.error ||
    ledger.isPending ||
    !!ledger.error ||
    collectionBlocked;
  const confirmationChanged =
    !!confirmation &&
    (confirmation.allocation !== allocation ||
      remaining === null ||
      confirmation.amount_cents - confirmation.tip_cents > remaining ||
      (!tipsAllowed && confirmation.tip_cents > 0) ||
      (requiresReason && !confirmation.note?.trim()));
  const methodName = (method: string) =>
    t(
      method === "CASH"
        ? "Cash"
        : method === "CARD"
          ? "Card — external terminal"
          : "Other",
    );
  const edit = (name: keyof typeof draft, value: string) =>
    setDraft((d) => ({ ...d, [name]: value }));
  const refresh = () => {
    void ledger.refetch();
    onRefreshBooking?.();
    if (canRecord) void operations.refetch();
  };
  const Container = embedded ? View : Screen;
  return (
    <Container {...(embedded ? { style: { gap: 16 } } : { maxWidth: 800, scrollTarget })}>
      {!embedded ? (
        <>
          <BackButton
            label={t(worker ? "My day" : "Booking details")}
            onPress={onBack}
          />
          <PageHeader
            title={t("Payments")}
            description={`${booking.customer_name_snapshot} · ${booking.service_name_snapshot}`}
            actions={
              <Button
                variant="outline"
                label={t("Refresh")}
                leading={<RefreshCw size={16} color={colors.text} />}
                disabled={busy || linkBusy || financialBusy || terminalBusy}
                loading={ledger.isFetching}
                onPress={refresh}
              />
            }
          />
        </>
      ) : null}
      <View style={{ gap: 12 }}>
        <BookingPaymentSummary booking={booking} ledger={ledger.data} worker={worker} />
        <View style={{ gap: 8, alignItems: "stretch" }}>
          {canRecord && (pending || unresolved || (collectible && (remaining ?? 0) > 0)) ? (
            <Button
              style={{ width: "100%" }}
              label={t(
                pending || unresolved ? "Resolve payment" : "Record payment",
              )}
              variant={tab === "record" ? "primary" : "outline"}
              leading={
                <HandCoins
                  size={18}
                  color={tab === "record" ? "#fff" : colors.text}
                />
              }
              disabled={busy || linkBusy || financialBusy || terminalBusy}
              onPress={() => selectAction("record")}
            />
          ) : null}
          {paymentLink && (remaining !== 0 || collectionBlocked) ? (
            <Button
              style={{ width: "100%" }}
              label={t("Request payment")}
              variant={tab === "request" ? "primary" : "outline"}
              leading={
                <Link2
                  size={18}
                  color={tab === "request" ? "#fff" : colors.text}
                />
              }
              disabled={
                busy ||
                linkBusy ||
                financialBusy ||
                terminalBusy ||
                !!pending ||
                unresolved ||
                (canRecord && (!ready || !operations.isSuccess))
              }
              onPress={() => selectAction("request")}
            />
          ) : null}
        </View>
        <Muted>
          {t(remaining === 0 && !collectionBlocked
            ? "No online payment is currently due."
            : "Record a payment already received, or send the customer a secure link to pay online.")}
        </Muted>
      </View>
      {canRecord ? <TerminalPanel
        key={`${user.id}:${prefix}`}
        canAcceptMerchantTerms={!worker && access.organization?.role?.name === "ORG_OWNER"}
        prefix={prefix}
        collectionComplete={remaining === 0 && !ledger.error}
        storageKey={`dation.terminal.${scope}.${user.id}.${org.id}.${id}`}
        disabled={busy || linkBusy || financialBusy || !!pending || unresolved}
        isCurrent={current}
        onBusy={setTerminalBusy}
        onPaid={refresh}
      /> : null}
      {bookingError ? (
        <Label accessibilityRole="alert">{bookingError}</Label>
      ) : null}
      {ledger.error ? (
        <Label accessibilityRole="alert">
          {errorText(ledger.error, t("Unable to load. Try again."))}
        </Label>
      ) : null}
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      {!ready && message ? (
        <Button
          label={t("Retry")}
          onPress={() => {
            setMessage("");
            setRestoreAttempt((n) => n + 1);
          }}
        />
      ) : null}
      {pending || unresolved ? (
        <Muted>
          {t(
            "Resolve the previous payment before recording or requesting another.",
          )}
        </Muted>
      ) : null}
      {/* Keep link recovery mounted while viewing the ledger or manual form. */}
      {!worker && "customer" in booking ? (
        <BookingFinancialActions
          compact
          booking={booking as BookingDetail}
          disabled={
            busy ||
            linkBusy ||
            terminalBusy ||
            bookingRefreshing ||
            !!bookingError ||
            !!pending ||
            unresolved ||
            !!confirmation ||
            (canRecord && (!ready || !operations.isSuccess))
          }
          onBusyChange={setFinancialBusy}
        />
      ) : null}
      <View
        ref={actionView}
        collapsable={false}
        onLayout={(event) => {
          actionTop.current = event.nativeEvent.layout.y;
          if (revealAfterLayout.current) {
            revealAfterLayout.current = false;
            revealAction();
          }
        }}
        style={{ gap: 16 }}
      >
      {paymentLink ? (
        <View style={{ display: tab === "request" ? "flex" : "none" }}>
          {paymentLink(
            busy ||
              financialBusy ||
    terminalBusy ||
              !!pending ||
              unresolved ||
              !!confirmation ||
              (canRecord && (!ready || !operations.isSuccess)),
            setLinkBusy,
            setCollectionBlocked,
          )}
        </View>
      ) : null}
      {tab === "record" && canRecord ? (
        <Card>
          <Label
            accessibilityRole="header"
            style={{ fontFamily: fonts.semibold }}
          >
            {t("Record payment")}
          </Label>
          <Muted>
            {t("Record money already received. This does not charge a card.")}
          </Muted>
          {pending ? (
            <>
              <Label>
                {t("Unconfirmed payment")}: {money(pending.amount_cents)} ·{" "}
                {methodName(pending.method)}
              </Label>
              <Muted>
                {t(
                  "Retry the original details. The same payment cannot be recorded twice.",
                )}
              </Muted>
              <Button
                label={t("Retry same payment")}
                loading={busy}
                disabled={linkBusy}
                onPress={() => void record(pending)}
              />
            </>
          ) : null}
          {operations.error ? (
            <>
              <Label accessibilityRole="alert">
                {errorText(operations.error, t("Unable to load. Try again."))}
              </Label>
              <Button
                label={t("Retry")}
                onPress={() => void operations.refetch()}
              />
            </>
          ) : null}
          {operations.data
            ?.filter((op) => op.idempotency_key !== pending?.idempotency_key)
            .map((op) => (
              <Card key={op.idempotency_key}>
                <StatusBadge status={op.status} />
                <Label>
                  {money(op.request_payload.amount_cents)} ·{" "}
                  {methodName(op.request_payload.method)}
                </Label>
                {op.error_message ? <Muted>{op.error_message}</Muted> : null}
                {op.status === "COMPLETED" ? (
                  <Button
                    variant="outline"
                    label={t("Acknowledge recorded payment")}
                    disabled={busy || linkBusy || financialBusy || terminalBusy}
                    onPress={() => void acknowledge(op)}
                  />
                ) : isManualPaymentBody(op.request_payload) ? (
                  <>
                    <Muted>
                      {t(
                        "Retry the original details. The same payment cannot be recorded twice.",
                      )}
                    </Muted>
                    <Button
                      label={t("Retry same payment")}
                      disabled={busy || linkBusy || financialBusy || terminalBusy}
                      onPress={() => void record(op.request_payload)}
                    />
                  </>
                ) : (
                  <Muted>
                    {t(
                      "Review this earlier payment in the Org website before recording another payment.",
                    )}
                  </Muted>
                )}
              </Card>
            ))}
          {!pending && !unresolved ? (
            collectionBlocked ? (
              <>
                <Muted>
                  {t(
                    "Check payment requests first. Cancel an open link or wait for a processing payment before recording money received.",
                  )}
                </Muted>
                {paymentLink ? (
                  <Button
                    variant="outline"
                    label={t("Request payment")}
                    onPress={() => selectAction("request")}
                  />
                ) : null}
              </>
            ) : !collectible ? (
              <Muted>
                {t("Nothing remains to be collected for this appointment.")}
              </Muted>
            ) : (
              <>
                <OptionPicker
                  label={t("Payment method")}
                  value={draft.method}
                  disabled={busy || linkBusy || financialBusy || terminalBusy}
                  onChange={(v) => {
                    setDraft((d) => {
                      const defaults = ledger.data?.manual_payment_fee_default;
                      return {
                        ...d,
                        method: v as typeof d.method,
                        ...(d.method === "CASH" && v !== "CASH"
                          ? {
                              feeMode: defaults?.mode ?? "UNKNOWN",
                              exactFee:
                                defaults?.fee_cents == null
                                  ? ""
                                  : (defaults.fee_cents / 100).toFixed(2),
                              percentage:
                                defaults?.rate_bps == null
                                  ? ""
                                  : (defaults.rate_bps / 100).toFixed(2),
                              fixedFee:
                                defaults?.fixed_cents == null
                                  ? ""
                                  : (defaults.fixed_cents / 100).toFixed(2),
                            }
                          : {}),
                      };
                    });
                  }}
                  options={["CASH", "CARD", "OTHER"].map((value) => ({
                    value,
                    label: methodName(value),
                  }))}
                />
                <Field
                  label={t(
                    tipsAllowed
                      ? "Total received (including tip)"
                      : "Amount collected",
                  )}
                  keyboardType="decimal-pad"
                  value={draft.amount}
                  onChangeText={(v) => edit("amount", v)}
                  editable={!busy && !linkBusy}
                />
                {tipsAllowed ? (
                  <Field
                    label={t("Tip included in amount")}
                    keyboardType="decimal-pad"
                    value={draft.tip}
                    onChangeText={(v) => edit("tip", v)}
                    editable={!busy && !linkBusy}
                  />
                ) : null}
                {draft.method !== "CASH" ? (
                  <>
                    <OptionPicker
                      label={t("Processor fee")}
                      value={draft.feeMode}
                      disabled={busy || linkBusy || financialBusy || terminalBusy}
                      onChange={(v) => edit("feeMode", v)}
                      options={[
                        { value: "UNKNOWN", label: t("Fee unknown") },
                        { value: "NONE", label: t("No fee") },
                        { value: "EXACT", label: t("Exact fee") },
                        { value: "RATE", label: t("Percentage + fixed") },
                      ]}
                    />
                    {draft.feeMode === "EXACT" ? (
                      <Field
                        label={t("Exact fee")}
                        value={draft.exactFee}
                        keyboardType="decimal-pad"
                        onChangeText={(v) => edit("exactFee", v)}
                        editable={!busy}
                      />
                    ) : null}
                    {draft.feeMode === "RATE" ? (
                      <>
                        <Field
                          label={t("Percentage")}
                          value={draft.percentage}
                          keyboardType="decimal-pad"
                          onChangeText={(v) => edit("percentage", v)}
                          editable={!busy}
                        />
                        <Field
                          label={t("Fixed fee")}
                          value={draft.fixedFee}
                          keyboardType="decimal-pad"
                          onChangeText={(v) => edit("fixedFee", v)}
                          editable={!busy}
                        />
                      </>
                    ) : null}
                    <Muted>
                      {t(
                        "Processing fees reduce business earnings, not the customer's paid balance.",
                      )}
                    </Muted>
                    {draft.feeMode === "UNKNOWN" ? (
                      <Muted>
                        {t(
                          "The processing fee is unknown, so actual business earnings may be lower.",
                        )}
                      </Muted>
                    ) : preview.fee !== null && preview.amount !== null ? (
                      <Label>
                        {t("Net payment received")}:{" "}
                        {money(preview.amount - preview.fee)}
                      </Label>
                    ) : null}
                  </>
                ) : null}
                <Field
                  label={t(
                    requiresReason ? "Reason (required)" : "Payment note",
                  )}
                  value={draft.note}
                  onChangeText={(v) => edit("note", v)}
                  maxLength={500}
                  editable={!busy}
                  multiline
                />
                {draft.amount && preview.error ? (
                  <Label accessibilityRole="alert">{t(preview.error)}</Label>
                ) : null}
                {preview.amount !== null &&
                preview.tip !== null &&
                !preview.error ? (
                  <Muted>
                    {t("Applied to balance")}:{" "}
                    {money(preview.amount - preview.tip)}
                  </Muted>
                ) : null}
                <Button
                  label={t("Review payment")}
                  disabled={disabled || !!preview.error}
                  onPress={() => {
                    if (
                      disabled ||
                      preview.error ||
                      preview.amount === null ||
                      preview.tip === null
                    )
                      return;
                    setConfirmation({
                      amount_cents: preview.amount,
                      tip_cents: preview.tip,
                      method: draft.method,
                      allocation,
                      note: draft.note.trim(),
                      idempotency_key: randomUUID(),
                      ...preview.fields,
                    });
                  }}
                />
              </>
            )
          ) : null}
        </Card>
      ) : null}
      </View>
      {tab !== "history" ? (
        <Button
          variant="ghost"
          label={t("Payment history")}
          disabled={busy || linkBusy || financialBusy || terminalBusy}
          onPress={() => setTab("history")}
        />
      ) : (
        <>
          <Label
            accessibilityRole="header"
            style={{ fontFamily: fonts.semibold }}
          >
            {t("Payment history")}
          </Label>
          {ledger.isPending ? (
            <LoadingState />
          ) : ledger.isSuccess && !ledger.data.items.length ? (
            <EmptyState
              title={t("No payments yet")}
              description={t(
                "Recorded payments and online checkout payments will appear here.",
              )}
              icon={<ReceiptText size={24} color={colors["text-muted"]} />}
            />
          ) : null}
          {ledger.data?.items.map((p) => (
            <Card key={p.id}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Label style={{ fontFamily: fonts.semibold }}>
                  {t(p.type)}
                </Label>
                <Label>{money(p.amount_cents, p.currency)}</Label>
              </View>
              <Muted>
                {p.method === "CARD" && p.channel !== "MANUAL"
                  ? t("Card")
                  : methodName(p.method)}{" "}
                · {t(p.settlement_status)}
              </Muted>
              <Muted>
                {new Intl.DateTimeFormat(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: booking.branch_timezone_snapshot,
                }).format(new Date(p.created_at))}
              </Muted>
              {p.tip_cents > 0 ? (
                <Label>
                  {t("Tip")}: {money(p.tip_cents, p.currency)}
                </Label>
              ) : null}
              <Muted>
                {t(
                  p.allocation === "CANCELLATION_FEE"
                    ? "Policy fee"
                    : "Service payment",
                )}
              </Muted>
              {p.channel === "MANUAL" &&
              p.method !== "CASH" &&
              p.type === "PAYMENT" &&
              p.settlement_status === "SUCCEEDED" ? (
                <Muted>
                  {t("Processor fee")}:{" "}
                  {p.external_processing_fee_cents == null
                    ? t("Fee unknown")
                    : money(p.external_processing_fee_cents, p.currency)}
                </Muted>
              ) : null}
              {p.note ? <Muted>{p.note}</Muted> : null}
            </Card>
          ))}
        </>
      )}
      <SheetPresence>{confirmation ? (
        <Sheet
          title={t("Confirm recorded payment")}
          onClose={() => setConfirmation(null)}
          busy={busy}
        >
          <Muted>
            {t(
              "Confirm that you have already received this money. Dation will not charge the customer.",
            )}
          </Muted>
          <Label>{methodName(confirmation.method)}</Label>
          <Label>
            {t("Amount collected")}: {money(confirmation.amount_cents)}
          </Label>
          {confirmation.tip_cents > 0 ? (
            <Label>
              {t("Tip")}: {money(confirmation.tip_cents)}
            </Label>
          ) : null}
          {confirmation.method !== "CASH" ? (
            <Label>
              {t("Processor fee")}:{" "}
              {preview.fee === null ? t("Fee unknown") : money(preview.fee)}
            </Label>
          ) : null}
          {confirmation.note ? <Muted>{confirmation.note}</Muted> : null}
          {confirmationChanged ? (
            <Label accessibilityRole="alert">
              {t("Payment details changed. Review the payment again.")}
            </Label>
          ) : null}
          <Button
            label={t("Record payment")}
            disabled={disabled || confirmationChanged}
            onPress={() => {
              if (disabled || confirmationChanged) return;
              const body = confirmation;
              setConfirmation(null);
              void record(body);
            }}
          />
          <Button
            variant="outline"
            label={t("Back to editing")}
            onPress={() => setConfirmation(null)}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </Container>
  );
}
