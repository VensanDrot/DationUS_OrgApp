import { LocalValidationError } from "../lib/validationError";
import { LoadingState } from "./LoadingState";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { View, Switch } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, Label, Muted } from "./ui";
import { Field } from "./Field";
import { api, errorText } from "../lib/session";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { WorkerOrganization } from "../lib/organizations";
import type { Booking, BookingNoShowPreview } from "../types/booking.types";
export function WorkerActions({
  booking,
  org,
  readError,
  onRetry,
  beforeNavigate,
}: {
  booking: Booking;
  org: WorkerOrganization;
  readError?: string;
  onRetry?: () => void;
  beforeNavigate?: (navigate: () => void) => void;
}) {
  const t = useT();
  const locale = usePreferences((s) => s.locale);
  const cache = useQueryClient();
  const [action, setAction] = useState<"no-show" | "arrival" | null>(null);
  const [reason, setReason] = useState("");
  const [waive, setWaive] = useState(false);
  const can = (permission: string) => org.permissions.includes(permission);
  const unavailable = !!readError || booking.worker_can_manage === false;
  const paymentAllowed = !unavailable && (can("RECORD_OWN_PAYMENT") || can("SEND_OWN_PAYMENT_LINK"));
  const canNavigate = useRef(paymentAllowed);
  useLayoutEffect(() => { canNavigate.current = paymentAllowed; }, [paymentAllowed]);
  const prefix = `/worker/${org.id}/bookings/${booking.id}`;
  const preview = useQuery({
    queryKey: ["worker", org.id, org.worker_id, "no-show", booking.id],
    enabled: action === "no-show",
    retry: false,
    queryFn: ({ signal }) =>
      api
        .get<BookingNoShowPreview>(prefix + "/no-show-preview", { signal })
        .then((r) => r.data),
  });
  const mutation = useMutation({
    mutationFn: (body: {
      status: string;
      reason?: string;
      no_show_fee_action?: "WAIVE" | "APPLY";
      apply_paid_no_show_fee?: boolean;
    }) => {
      if (unavailable || (body.status === "NO_SHOW" && (!preview.isSuccess || preview.isFetching || !!preview.error)))
        throw new LocalValidationError(t("Unable to load. Try again."));
      return api.patch(prefix + "/status", body);
    },
    onSuccess: async () => {
      setAction(null);
      setReason("");
      setWaive(false);
      await cache.invalidateQueries({ queryKey: ["worker", org.id] });
    },
  });
  const locked = unavailable || mutation.isPending || (action === "no-show" && preview.isFetching);
  const [applyFee, setApplyFee] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const starts = new Date(booking.starts_at).getTime();
  const canRecover =
    booking.status === "NO_SHOW" &&
    can("START_OWN_APPOINTMENT") &&
    (can("WAIVE_OWN_NO_SHOW_FEE") ||
      (booking.cancellation_fee_cents === 0 &&
        booking.deposit_retained_cents === 0 &&
        booking.deposit_cancellation_credit_cents === 0));
  const money = (cents: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: booking.currency,
    }).format(cents / 100);
  const show = (next: typeof action) => {
    if (locked) return;
    mutation.reset();
    setReason("");
    setWaive(false);
    setApplyFee(false);
    setAction(next);
  };
  if (booking.worker_can_manage === false) return <Muted>{t("Lead master manages attendee actions")}</Muted>;
  return (
    <View style={{ gap: 10 }}>
      {readError ? <View style={{ gap: 8 }}><Label accessibilityRole="alert">{readError}</Label>{onRetry ? <Button secondary label={t("Retry")} onPress={onRetry} /> : null}</View> : null}
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {booking.status === "CONFIRMED" && can("START_OWN_APPOINTMENT") ? (
          <Button
            label={t("Start")}
            disabled={starts - now > 3600000 || locked}
            onPress={() => !locked && mutation.mutate({ status: "IN_PROGRESS" })}
          />
        ) : null}
        {(booking.status === "IN_PROGRESS" ||
          (booking.status === "CONFIRMED" && starts <= now)) &&
        can("COMPLETE_OWN_APPOINTMENT") ? (
          <Button
            label={t("Complete")}
            disabled={locked}
            onPress={() => !locked && mutation.mutate({ status: "COMPLETED" })}
          />
        ) : null}
        {booking.status === "CONFIRMED" &&
        starts <= now &&
        can("MARK_OWN_NO_SHOW") ? (
          <Button
            secondary
            label={t("No-show")}
            disabled={locked}
            onPress={() => show("no-show")}
          />
        ) : null}
        {canRecover ? (
          <Button
            secondary
            label={t("Customer arrived")}
            disabled={locked}
            onPress={() => show("arrival")}
          />
        ) : null}
        {can("RECORD_OWN_PAYMENT") || can("SEND_OWN_PAYMENT_LINK") ? (
          <Button
            secondary
            label={t("Payments")}
            disabled={locked}
            onPress={() => {
              if (locked) return;
              const navigate = () => {
                if (!canNavigate.current) return;
                router.push({
                  pathname: "/worker-payment/[id]",
                  params: {
                    id: booking.id,
                    date: new Intl.DateTimeFormat("en-CA", {
                      timeZone: booking.branch_timezone_snapshot,
                      year: "numeric", month: "2-digit", day: "2-digit",
                    }).format(new Date(booking.starts_at)),
                  },
                });
              };
              if (beforeNavigate) beforeNavigate(navigate);
              else navigate();
            }}
          />
        ) : null}
      </View>
      {booking.status === "CONFIRMED" &&
      starts - now > 3600000 &&
      can("START_OWN_APPOINTMENT") ? (
        <Muted>{t("Available one hour before the appointment")}</Muted>
      ) : null}
      {mutation.error ? (
        <Label accessibilityRole="alert">
          {errorText(mutation.error, t("Appointment wasn't updated"))}
        </Label>
      ) : null}
      {action ? (
        <Card>
          <Label>
            {t(
              action === "no-show"
                ? "Mark customer as no-show"
                : "Customer arrived after no-show",
            )}
          </Label>
          {action === "no-show" ? (
            <>
              <Muted>
                {t(
                  "Review the financial outcome before changing the appointment.",
                )}
              </Muted>
              {preview.isPending || preview.isFetching ? (
                <LoadingState />
              ) : preview.error ? (
                <>
                  <Label>
                    {errorText(preview.error, t("Unable to load. Try again."))}
                  </Label>
                  <Button
                    secondary
                    label={t("Retry")}
                    onPress={() => {
                      void preview.refetch();
                    }}
                  />
                </>
              ) : preview.data ? (
                <>
                  <Label>
                    {t("Policy fee")}: {money(preview.data.fee_cents)}
                  </Label>
                  <Muted>
                    {t("Deposit retained")}:{" "}
                    {money(preview.data.deposit_retained_cents)}
                  </Muted>
                  <Muted>
                    {t("Additional balance")}:{" "}
                    {money(preview.data.additional_fee_cents)}
                  </Muted>
                  {preview.data.enrollment_covered ? (
                    <Muted>
                      {t(
                        preview.data.enrollment_credit_effect === "RETURNED"
                          ? "No cash fee. The visit credit will be returned to its original enrollment cycle."
                          : preview.data.enrollment_credit_effect === "RETAINED"
                            ? "No cash fee. The visit credit will remain used."
                            : "No cash fee. No visit credit will be deducted.",
                      )}
                    </Muted>
                  ) : null}
                  {can("WAIVE_OWN_NO_SHOW_FEE") &&
                  (preview.data.fee_cents > 0 ||
                    preview.data.deposit_retained_cents > 0) ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Switch
                        accessibilityLabel={t("Waive the no-show fee")}
                        value={waive}
                        disabled={locked}
                        onValueChange={setWaive}
                      />
                      <Label>{t("Waive the no-show fee")}</Label>
                    </View>
                  ) : null}
                  {!waive && preview.data.additional_fee_cents > 0 ? (
                    <Muted>
                      {t(
                        preview.data.automatic_collection_requested
                          ? "Confirming requests automatic collection from an authorized card."
                          : "The fee will be recorded but not charged. A manager can collect it or send a payment request.",
                      )}
                    </Muted>
                  ) : null}
                </>
              ) : null}
            </>
          ) : (
            <Muted>
              {t(
                Number(booking.cancellation_fee_paid_cents ?? 0) > 0
                  ? can("RECORD_OWN_PAYMENT") && can("WAIVE_OWN_NO_SHOW_FEE") && applyFee
                    ? "The fee stays separate unless you choose to apply it. Applying it reduces the appointment balance without another charge, with tax included in the credit."
                    : "A no-show fee was already collected. It will remain recorded for a manager to review or refund; it will not reduce the service balance."
                  : "Any uncollected no-show fee and open no-show payment link will be cancelled.",
              )}
            </Muted>
          )}
          {action === "arrival" && can("RECORD_OWN_PAYMENT") && can("WAIVE_OWN_NO_SHOW_FEE") ? <View style={{gap:8}}><Label>{t("Apply paid no-show fee to this appointment")}</Label><Switch value={applyFee} onValueChange={setApplyFee} disabled={locked} accessibilityLabel={t("Apply paid no-show fee to this appointment")} /><Muted>{t("The fee stays separate unless you choose to apply it. Applying it reduces the appointment balance without another charge, with tax included in the credit.")}</Muted></View> : null}
          {action === "arrival" || waive ? (
            <Field
              label={t("Reason")}
              value={reason}
              onChangeText={setReason}
              editable={!locked}
              maxLength={500}
            />
          ) : null}
          <Button
            label={t(
              action === "no-show" ? "Confirm no-show" : "Resume appointment",
            )}
            loading={mutation.isPending}
            disabled={
              locked || (action === "no-show" && (!preview.isSuccess || preview.isFetching || !!preview.error)) ||
              ((waive || action === "arrival") && !reason.trim())
            }
            onPress={() =>
              !locked && mutation.mutate(
                action === "arrival"
                  ? { status: "IN_PROGRESS", reason: reason.trim(), apply_paid_no_show_fee: can("RECORD_OWN_PAYMENT") && can("WAIVE_OWN_NO_SHOW_FEE") && applyFee }
                  : {
                      status: "NO_SHOW",
                      no_show_fee_action: waive ? "WAIVE" : "APPLY",
                      ...(waive ? { reason: reason.trim() } : {}),
                    },
              )
            }
          />
          <Button
            secondary
            label={t("Cancel")}
            disabled={mutation.isPending}
            onPress={() => setAction(null)}
          />
        </Card>
      ) : null}
    </View>
  );
}
