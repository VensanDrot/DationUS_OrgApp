import { StatusBadge } from "../StatusBadge";
import { LoadingState } from "../LoadingState";
import { useEffect, useRef, useState } from "react";
import { Share, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import QRCode from "react-native-qrcode-svg";
import { Button, Card, Label, Muted } from "../ui";
import { Field } from "../Field";
import { ToggleField } from "../ToggleField";
import { api, errorText, useSession } from "../../lib/session";
import { permits, useOrganization } from "../../lib/organizations";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { parseUsd } from "../../lib/money";
import { managementPaymentLink } from "../../lib/managementPaymentLink";
import type { Booking } from "../../types/booking.types";
import type {
  BookingPaymentLedger,
  BookingTaxPreview,
} from "../../types/booking-payment.types";
import type { PaymentRequest } from "../../types/payment-request.types";

export function ManagementPaymentRequests({
  booking,
  initialPrincipal,
  bookingBlocked,
  onBusyChange,
  worker = false,
  onCollectionBlockedChange,
}: {
  booking: Booking & { customer?: { primary_email?: string | null } | null };
  initialPrincipal?: string;
  bookingBlocked: boolean;
  onBusyChange: (busy: boolean) => void;
  worker?: boolean;
  onCollectionBlockedChange?: (blocked: boolean) => void;
}) {
  const access = useOrganization();
  const org = (worker ? access.workerOrganization : access.organization)!;
  const scope = worker ? "worker" : "org";
  const user = useSession((s) => s.user)!;
  const t = useT(),
    cache = useQueryClient(),
    locale = usePreferences((s) => s.locale);
  const canRecord = worker
    ? access.workerOrganization!.permissions.includes("SEND_OWN_PAYMENT_LINK")
    : permits(access.organization!, ["RECORD_PAYMENT"]);
  const prefix = `/${worker ? "worker" : "orgs"}/${org.id}/bookings/${encodeURIComponent(booking.id)}`;
  const key = [scope, org.id, user.id, "payment-requests", booking.id];
  const [amount, setAmount] = useState(() => initialPrincipal && /^\d+$/.test(initialPrincipal) && Number.isSafeInteger(Number(initialPrincipal)) ? (Number(initialPrincipal) / 100).toFixed(2) : ""),
    [tips, setTips] = useState(true);
  const canEmail = worker || !!booking.customer?.primary_email;
  const [sendEmail, setSendEmail] = useState(
    !worker && !!booking.customer?.primary_email,
  );
  const [cancelId, setCancelId] = useState<string | null>(null),
    [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false),
    [uncertain, setUncertain] = useState(false),
    [message, setMessage] = useState("");
  const flight = useRef(false);
  useUnsavedChanges(
    amount || cancelId || reason
      ? JSON.stringify([amount, cancelId, reason, tips, sendEmail])
      : null,
    busy,
  );
  const requests = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) =>
      (
        await api.get<PaymentRequest[]>(prefix + "/payment-requests", {
          signal,
        })
      ).data,
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.some((r) => r.status === "PROCESSING") ? 2500 : 30000,
  });
  const ledger = useQuery({
    queryKey: [scope, org.id, user.id, "payment-ledger", booking.id],
    queryFn: async ({ signal }) =>
      (await api.get<BookingPaymentLedger>(prefix + "/payments", { signal }))
        .data,
    retry: false,
  });
  const requestStates = requests.data
    ?.map((r) => `${r.id}:${r.status}`)
    .join(",");
  useEffect(() => {
    if (requestStates === undefined) return;
    void cache.invalidateQueries({
      queryKey: [scope, org.id, user.id, "payment-ledger", booking.id],
    });
    void cache.invalidateQueries({
      queryKey: [scope, org.id, user.id, "booking", booking.id],
    });
    void cache.invalidateQueries({
      queryKey: [scope, org.id, user.id, "tax-preview", booking.id],
    });
    if (worker)
      void cache.invalidateQueries({
        queryKey: [scope, org.id, user.id, "bookings"],
      });
  }, [requestStates, cache, org.id, user.id, booking.id, scope, worker]);
  const fee = ["CANCELLED", "NO_SHOW"].includes(booking.status);
  const hasActive = requests.data?.some((r) =>
    ["OPEN", "PROCESSING"].includes(r.status),
  );
  const preview = useQuery({
    queryKey: [scope, org.id, user.id, "tax-preview", booking.id],
    enabled:
      !fee &&
      requests.isSuccess &&
      !hasActive &&
      ledger.isSuccess &&
      ledger.data.summary.paymentStatus !== "REFUNDED" &&
      booking.payment_status !== "REFUNDED",
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingTaxPreview>(prefix + "/payment-preview", {
          signal,
        })
      ).data,
    retry: false,
  });
  const state = managementPaymentLink(
    booking,
    requests.data,
    ledger.data,
    preview.data,
  );
  const { active } = state;
  const amountCents = amount.trim() ? parseUsd(amount) : state.remaining;
  const error =
    requests.error ??
    ledger.error ??
    (!fee && !hasActive && !state.refunded ? preview.error : null);
  const loading =
    requests.isFetching ||
    ledger.isFetching ||
    (!fee && !hasActive && !state.refunded && preview.isFetching);
  const blocked = busy || uncertain || bookingBlocked || loading || !!error;
  const manualBlocked =
    uncertain ||
    !!requests.error ||
    requests.isPending ||
    !!requests.data?.some(
      (r) =>
        r.allocation === state.allocation &&
        ["OPEN", "PROCESSING"].includes(r.status),
    );
  useEffect(() => {
    onCollectionBlockedChange?.(manualBlocked);
  }, [manualBlocked, onCollectionBlockedChange]);
  const money = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: booking.currency,
    }).format(value / 100);
  async function refresh() {
    if (flight.current) return;
    setMessage("");
    try {
      const list = await requests.refetch({ throwOnError: true });
      await ledger.refetch({ throwOnError: true });
      if (
        !fee &&
        !list.data?.some((r) => ["OPEN", "PROCESSING"].includes(r.status)) &&
        !state.refunded
      )
        await preview.refetch({ throwOnError: true });
      setUncertain(false);
      setCancelId(null);
      setReason("");
      void cache.invalidateQueries({
        queryKey: [scope, org.id, user.id, "booking", booking.id],
      });
    } catch (e) {
      setMessage(errorText(e, t("Unable to load. Try again.")));
    }
  }
  async function save(cancel: boolean) {
    if (flight.current || blocked || !canRecord) return;
    if (
      cancel
        ? !active ||
          active.id !== cancelId ||
          active.status !== "OPEN" ||
          !reason.trim()
        : !state.collectible ||
          amountCents === null ||
          amountCents <= 0 ||
          amountCents > state.remaining!
    )
      return;
    flight.current = true;
    setBusy(true);
    onBusyChange(true);
    setMessage("");
    try {
      if (cancel) {
        await api.post(prefix + `/payment-requests/${active!.id}/cancel`, {
          reason: reason.trim(),
        });
        setCancelId(null);
        setReason("");
      } else {
        const created = (
          await api.post<PaymentRequest>(prefix + "/payment-requests", {
            allocation: state.allocation,
            principal_cents: amountCents,
            tips_allowed: state.tipsAllowed && tips,
            send_email: canEmail && sendEmail,
          })
        ).data;
        cache.setQueryData<PaymentRequest[]>(key, (old) => [
          created,
          ...(old ?? []).filter((r) => r.id !== created.id),
        ]);
        setAmount("");
        if (sendEmail)
          setMessage(
            t(
              created.email_queued
                ? "Payment email queued."
                : "The link was created, but no email was queued. Share it with the customer.",
            ),
          );
      }
      await requests.refetch({ throwOnError: true });
      void cache.invalidateQueries({ queryKey: [scope, org.id] });
    } catch (e) {
      setUncertain(true);
      setMessage(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }
  return (
    <Card>
      <Label accessibilityRole="header">{t("Request payment")}</Label>
      <Muted>
        {t(
          "Send a secure checkout link. The customer pays online; you can share it or let them scan the QR code.",
        )}
      </Muted>
      {error ? (
        <Label accessibilityRole="alert">
          {errorText(error, t("Unable to load. Try again."))}
        </Label>
      ) : null}
      {uncertain ? (
        <Muted>
          {t(
            "Refresh payment links before trying again. The previous request may have completed.",
          )}
        </Muted>
      ) : null}
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      {active ? (
        <>
          <StatusBadge status={active.status} />
          <Label>{money(active.principal_cents)}</Label>
          <Muted>
            {t(
              active.allocation === "SERVICE"
                ? "Service payment"
                : "Cancellation fee",
            )}
          </Muted>
          <Muted>
            {t("Expires")}:{" "}
            {new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: booking.branch_timezone_snapshot,
            }).format(new Date(active.expires_at))}
          </Muted>
          {active.status === "OPEN" ? (
            <>
              <View
                style={{
                  alignSelf: "center",
                  backgroundColor: "#ffffff",
                  padding: 16,
                  borderRadius: 12,
                }}
                accessible
                accessibilityLabel={t("Payment link QR code")}
              >
                <QRCode
                  value={active.payment_url}
                  size={180}
                  color="#000000"
                  backgroundColor="#ffffff"
                />
              </View>
              <Label selectable>{active.payment_url}</Label>
              <Button
                label={t("Share payment link")}
                disabled={busy || uncertain || bookingBlocked || !!error}
                onPress={() => {
                  void Share.share({ message: active.payment_url }).catch((e) =>
                    setMessage(errorText(e, t("Unable to share link."))),
                  );
                }}
              />
              {canRecord ? (
                cancelId === active.id ? (
                  <>
                    <Muted>
                      {t(
                        "Cancel this checkout link? The current QR code and URL will stop accepting payments.",
                      )}
                    </Muted>
                    <Field
                      label={t("Reason (required)")}
                      value={reason}
                      onChangeText={setReason}
                      editable={!busy}
                      maxLength={500}
                      multiline
                    />
                    <Button
                      variant="danger"
                      label={t("Cancel payment link")}
                      loading={busy}
                      disabled={blocked || !reason.trim()}
                      onPress={() => void save(true)}
                    />
                    <Button
                      secondary
                      label={t("Keep link")}
                      disabled={busy}
                      onPress={() => {
                        setCancelId(null);
                        setReason("");
                      }}
                    />
                  </>
                ) : (
                  <Button
                    variant="outline"
                    label={t("Cancel link")}
                    disabled={blocked}
                    onPress={() => setCancelId(active.id)}
                  />
                )
              ) : null}
            </>
          ) : (
            <Muted>
              {t(
                "Payment is processing. Wait for confirmation before collecting another way.",
              )}
            </Muted>
          )}
        </>
      ) : requests.isPending ||
        ledger.isPending ||
        (!fee && !state.refunded && preview.isPending) ? (
        <LoadingState />
      ) : state.collectible && canRecord ? (
        <>
          <Label>
            {t("Remaining before tax")}: {money(state.remaining!)}
          </Label>
          <Field
            label={t("Amount before tax")}
            value={amount}
            placeholder={(state.remaining! / 100).toFixed(2)}
            onChangeText={setAmount}
            editable={!busy}
            keyboardType="decimal-pad"
          />
          {amountCents === null ||
          amountCents <= 0 ||
          amountCents > state.remaining! ? (
            <Muted>
              {t(
                "Enter an amount greater than zero and no more than the remaining balance.",
              )}
            </Muted>
          ) : null}
          {state.tipsAllowed ? (
            <ToggleField
              label={t("Allow tips at checkout")}
              value={tips}
              onChange={setTips}
              disabled={busy}
            />
          ) : null}
          {canEmail ? (
            <ToggleField
              label={t("Email payment link to customer")}
              value={sendEmail}
              onChange={setSendEmail}
              disabled={busy}
            />
          ) : null}
          <Muted>
            {t(
              "Taxes and applicable checkout fees are shown to the customer before payment.",
            )}
          </Muted>
          <Button
            label={t("Create payment link")}
            loading={busy}
            disabled={
              blocked ||
              amountCents === null ||
              amountCents <= 0 ||
              amountCents > state.remaining!
            }
            onPress={() => void save(false)}
          />
        </>
      ) : !error ? (
        <Muted>
          {t(
            state.refunded
              ? "Fully refunded balances cannot be collected again through online checkout."
              : !canRecord
                ? "You can view payment links but cannot create or cancel them."
                : "Nothing remains to be collected for this appointment.",
          )}
        </Muted>
      ) : null}
      <Button
        variant="outline"
        label={t("Refresh payment links")}
        loading={loading}
        disabled={busy}
        onPress={() => void refresh()}
      />
    </Card>
  );
}
