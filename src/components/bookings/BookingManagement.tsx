import { WeekAvailability } from "./WeekAvailability";
import { SheetPresence } from "../SheetPresence";
import { LoadingState } from "../LoadingState";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import {
  CalendarClock,
  ChevronRight,
  Ellipsis,
  Undo2,
  UserX,
  XCircle,
  Play,
  Check,
  ArrowRight,
} from "lucide-react-native";
import { fonts, useTheme } from "../../design/theme";
import { isAxiosError } from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, Label, Muted } from "../ui";
import { Sheet } from "../Sheet";
import { Field } from "../Field";
import { DateField } from "../DateField";
import { OptionPicker } from "../WorkflowControls";
import { ToggleField } from "../ToggleField";
import { api, errorText, useSession } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
import { requestLeave } from "../../lib/unsavedChanges";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import {
  bookingActionLabels,
  bookingStatusPayload,
  managementBookingActions,
  unconfirmedBookingWrite,
  type BookingAction,
} from "../../lib/bookingManagement";
import type {
  Booking,
  BookingDetail,
  BookingAvailability,
  BookingCancellationInitiator,
  BookingCancellationPreview,
  BookingNoShowPreview,
} from "../../types/booking.types";

const noShowSourceLabels: Record<BookingNoShowPreview["fee_source"], string> = {
  WORKER_BRANCH: "Master override at this branch",
  WORKER: "Master override across branches",
  BRANCH_SERVICE: "Service override at this branch",
  SERVICE: "Service default",
  BRANCH: "Branch default",
  ORGANIZATION: "Organization default",
  NONE: "No fee configured",
  LEGACY_SNAPSHOT: "Legacy booking snapshot",
};

export function BookingManagement({
  booking,
  refreshing,
  loadError,
  reload,
  compact = false,
  onRebook,
  onDetails,
}: {
  booking: Booking;
  compact?: boolean;
  onRebook?: () => void;
  onDetails?: () => void;
  refreshing: boolean;
  loadError: boolean;
  reload: () => Promise<unknown>;
}) {
  const org = useOrganization((s) => s.organization)!;
  const t = useT();
  const { colors } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [action, setAction] = useState<BookingAction | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const actions = managementBookingActions(
    booking,
    permits(org, ["UPDATE_BOOKING"]),
    permits(org, ["CANCEL_BOOKING"]),
    clock,
  );
  const primary = actions.find((value) =>
    ["CONFIRM", "START", "COMPLETE", "ARRIVED"].includes(value),
  );
  const secondary = (
    ["RESCHEDULE", "UNDO", "NO_SHOW", "CANCEL"] as const
  ).filter((value) => actions.includes(value));
  const menuDetails = {
    RESCHEDULE: {
      icon: CalendarClock,
      description: "Choose another time or worker.",
    },
    NO_SHOW: {
      icon: UserX,
      description: "Review the policy fee before marking a no-show.",
    },
    UNDO: {
      icon: Undo2,
      description: "Return an accidentally started visit to confirmed.",
    },
    CANCEL: {
      icon: XCircle,
      description: "Review cancellation costs before confirming.",
    },
  };
  return (
    <>
      {actions.length || onRebook || onDetails ? (
        <View style={{ gap: 6, ...(compact ? {flexDirection: "row", alignItems: "center", flexWrap: "wrap"} as const : {}) }}>
          {primary ? (
            <Button
              label={t(compact ? ({CONFIRM: "Confirm", START: "Start", COMPLETE: "Complete", ARRIVED: "Customer arrived"}[primary as "CONFIRM" | "START" | "COMPLETE" | "ARRIVED"]) : bookingActionLabels[primary])}
              variant={compact ? "secondary" : "primary"}
              size={compact ? "sm" : "md"}
              leading={
                primary === "START" || primary === "ARRIVED" ? (
                  <Play size={17} color={compact ? colors.text : "#fff"} />
                ) : (
                  <Check size={17} color={compact ? colors.text : "#fff"} />
                )
              }
              disabled={refreshing || loadError}
              onPress={() => setAction(primary)}
            />
          ) : null}
          {secondary.length || onRebook ? (
            compact ? <Pressable accessibilityRole="button" accessibilityLabel={t("More booking actions")} disabled={refreshing || loadError} onPress={() => setMenuOpen(true)} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><Ellipsis size={16} color={colors["text-muted"]}/></Pressable> : <Button
              label={t("More actions")}
              variant="ghost"
              leading={<Ellipsis size={19} color={colors["text-muted"]} />}
              disabled={refreshing || loadError}
              onPress={() => setMenuOpen(true)}
            />
          ) : null}
          {onDetails && <Pressable accessibilityRole="button" accessibilityLabel={t("Open booking details")} onPress={onDetails} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><View style={{width: 32, height: 32, borderRadius: 12, backgroundColor: colors["surface-muted"], alignItems: "center", justifyContent: "center"}}><ArrowRight size={16} color={colors["text-muted"]}/></View></Pressable>}
        </View>
      ) : null}
      <SheetPresence>{menuOpen ? (
        <Sheet title={t("Manage booking")} onClose={() => setMenuOpen(false)}>
          {(dismiss) => (
            <>
              <View style={{ gap: 3 }}>
                <Label style={{ fontFamily: fonts.semibold }}>
                  {booking.customer_name_snapshot}
                </Label>
                <Muted>{booking.service_name_snapshot}</Muted>
              </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                {secondary.map((value, index) => {
                  const detail = menuDetails[value as keyof typeof menuDetails];
                  const Icon = detail.icon;
                  return (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityLabel={t(bookingActionLabels[value])}
                      disabled={refreshing || loadError}
                      onPress={() => dismiss(() => setAction(value))}
                      style={({ pressed }) => ({
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        padding: 16,
                        minHeight: 76,
                        borderTopWidth: index ? 1 : 0,
                        borderColor: colors.border,
                        backgroundColor: pressed
                          ? colors["surface-hover"]
                          : colors.surface,
                        opacity: refreshing || loadError ? 0.5 : 1,
                      })}
                    >
                      <Icon
                        size={20}
                        color={
                          value === "CANCEL"
                            ? colors.danger
                            : colors["text-muted"]
                        }
                      />
                      <View style={{ flex: 1, gap: 3 }}>
                        <Label
                          style={{
                            fontFamily: fonts.medium,
                            color:
                              value === "CANCEL" ? colors.danger : colors.text,
                          }}
                        >
                          {t(bookingActionLabels[value])}
                        </Label>
                        <Label
                          style={{
                            fontSize: 12,
                            lineHeight: 18,
                            color: colors["text-muted"],
                          }}
                        >
                          {t(detail.description)}
                        </Label>
                      </View>
                      <ChevronRight size={16} color={colors["text-subtle"]} />
                    </Pressable>
                  );
                })}
              </View>
              {onRebook && <Button variant="ghost" label={t(["COMPLETED", "CANCELLED", "NO_SHOW"].includes(booking.status) ? "Book again" : "Schedule next visit")} leading={<CalendarClock size={16} color={colors["text-muted"]}/>} onPress={() => dismiss(onRebook)}/>}
              {booking.class_session_id ? (
                <Muted>
                  {t(
                    "To move a class reservation, cancel it and choose another scheduled class.",
                  )}
                </Muted>
              ) : null}
            </>
          )}
        </Sheet>
      ) : null}</SheetPresence>
      <SheetPresence>{action ? (
        <ActionForm
          key={`${org.id}:${booking.id}:${action}`}
          action={action}
          booking={booking}
          allowed={actions.includes(action)}
          refreshing={refreshing}
          loadError={loadError}
          reload={reload}
          close={() => setAction(null)}
        />
      ) : null}</SheetPresence>
    </>
  );
}
function ActionForm({
  action,
  booking,
  allowed,
  refreshing,
  loadError,
  reload,
  close,
}: {
  action: BookingAction;
  booking: Booking;
  allowed: boolean;
  refreshing: boolean;
  loadError: boolean;
  reload: () => Promise<unknown>;
  close: () => void;
}) {
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient();
  const { colors } = useTheme();
  const prefix = `/orgs/${org.id}/bookings/${booking.id}`;
  const [initialVersion] = useState(booking.updated_at);
  const [reason, setReason] = useState(""),
    [overrideReason, setOverrideReason] = useState("");
  const [initiator, setInitiator] =
    useState<BookingCancellationInitiator>("BUSINESS_DECISION");
  const [applyFee, setApplyFee] = useState(false);
  const [waive, setWaive] = useState(false),
    [busy, setBusy] = useState(false),
    [uncertain, setUncertain] = useState(false);
  const [message, setMessage] = useState(""),
    [conflict, setConflict] = useState(false);
  const [worker, setWorker] = useState(booking.worker_id),
    [slot, setSlot] = useState("");
  const [date, setDate] = useState(() =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: booking.branch_timezone_snapshot,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(booking.starts_at)),
  );
  const flight = useRef(false);
  const changed = booking.updated_at !== initialVersion;
  const [initialDate] = useState(date);
  const dirty = !!(
    reason ||
    overrideReason ||
    slot ||
    waive ||
    applyFee ||
    initiator !== "BUSINESS_DECISION" ||
    date !== initialDate ||
    worker !== booking.worker_id
  );
  useUnsavedChanges(
    dirty
      ? JSON.stringify([
          reason,
          overrideReason,
          slot,
          waive,
          applyFee,
          initiator,
          date,
          worker,
        ])
      : null,
    busy,
  );
  const cancellation = useQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      "cancellation-preview",
      booking.id,
      initiator,
    ],
    enabled: action === "CANCEL" && allowed && !changed,
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingCancellationPreview>(
          prefix + "/cancellation-preview",
          { params: { initiator }, signal },
        )
      ).data,
    retry: false,
    refetchInterval: 30000,
  });
  const noShow = useQuery({
    queryKey: ["org", org.id, user.id, "no-show-preview", booking.id],
    enabled: action === "NO_SHOW" && allowed && !changed,
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingNoShowPreview>(prefix + "/no-show-preview", {
          signal,
        })
      ).data,
    retry: false,
    refetchInterval: 30000,
  });
  const availability = useQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      "reschedule-availability",
      booking.id,
      date,
    ],
    enabled: action === "RESCHEDULE" && allowed && !changed,
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingAvailability>(
          `/orgs/${org.id}/bookings/availability`,
          {
            params: {
              branch_id: booking.branch_id,
              service_id: booking.service_id,
              booking_id: booking.id,
              date,
              include_closing_overrides: true,
              ignore_advance_window: true,
            },
            signal,
          },
        )
      ).data,
    retry: false,
    refetchInterval: 30000,
  });
  const selected = availability.data?.slots.find(
    (s) => s.worker.id === worker && s.starts_at === slot,
  );
  const reasonRequired =
    action === "CANCEL" ||
    action === "UNDO" ||
    action === "ARRIVED" ||
    (action === "NO_SHOW" && waive) ||
    (action === "RESCHEDULE" &&
      (!!selected?.requires_closing_override || conflict));
  const previewError =
    action === "CANCEL"
      ? cancellation.error
      : action === "NO_SHOW"
        ? noShow.error
        : action === "RESCHEDULE"
          ? availability.error
          : null;
  const previewBusy =
    action === "CANCEL"
      ? cancellation.isFetching
      : action === "NO_SHOW"
        ? noShow.isFetching
        : action === "RESCHEDULE"
          ? availability.isFetching
          : false;
  const previewReady =
    action === "CANCEL"
      ? !!cancellation.data
      : action === "NO_SHOW"
        ? !!noShow.data
        : action === "RESCHEDULE"
          ? !!selected
          : true;
  const controlsLocked = busy || !allowed || changed || refreshing || loadError || uncertain;
  const disabled =
    controlsLocked ||
    !!previewError ||
    previewBusy ||
    !previewReady ||
    (reasonRequired && !reason.trim()) ||
    (action === "CANCEL" &&
      initiator === "STAFF_OVERRIDE" &&
      !overrideReason.trim());
  const money = (v: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: booking.currency,
    }).format(v / 100);
  const row = (label: string, value: number, total = false) => (
    <View
      key={label}
      style={{ flexDirection: "row", gap: 16, justifyContent: "space-between", ...(total ? { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 } : {}) }}
    >
      <View style={{ flex: 1 }}>
        {total ? <Label style={{ fontFamily: fonts.semibold }}>{t(label)}</Label> : <Muted>{t(label)}</Muted>}
      </View>
      <Label style={{ maxWidth: "45%", textAlign: "right", ...(total ? { fontFamily: fonts.semibold } : {}) }}>{money(value)}</Label>
    </View>
  );
  async function submit() {
    if (flight.current || disabled) return;
    const state = useOrganization.getState();
    if (useSession.getState().user?.id !== user.id || state.mode !== "management" || state.organization?.id !== org.id || !managementBookingActions(booking, permits(state.organization, ["UPDATE_BOOKING"]), permits(state.organization, ["CANCEL_BOOKING"])).includes(action)) {
      setMessage(t("Your access changed. Refresh and try again."));
      return;
    }
    flight.current = true;
    setBusy(true);
    setMessage("");
    try {
      let updated: Booking;
      if (action === "CANCEL")
        updated = (
          await api.post<Booking>(prefix + "/cancel", {
            reason: reason.trim(),
            initiator,
            override_reason:
              initiator === "STAFF_OVERRIDE" ? overrideReason.trim() : null,
          })
        ).data;
      else if (action === "RESCHEDULE")
        updated = (
          await api.patch<Booking>(prefix + "/reschedule", {
            worker_id: worker,
            starts_at: selected!.starts_at,
            reason: reason.trim() || null,
            allow_closing_override: !!selected!.requires_closing_override,
            allow_customer_conflict: conflict,
            override_reason: reason.trim() || null,
          })
        ).data;
      else
        updated = (
          await api.patch<Booking>(
            prefix + "/status",
            {...bookingStatusPayload(action, reason, waive), ...(action === "ARRIVED" ? {apply_paid_no_show_fee: permits(org,["RECORD_PAYMENT"]) && applyFee} : {})},
          )
        ).data;
      cache.setQueryData<BookingDetail>(["org", org.id, user.id, "booking", booking.id], previous => previous ? {...previous, ...updated} : undefined);
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
      close();
    } catch (e) {
      if (
        action === "RESCHEDULE" &&
        isAxiosError(e) &&
        e.response?.data?.code === "CUSTOMER_CONFLICT"
      ) {
        setConflict(true);
        setMessage(
          t(
            "This customer already has another booking at that time. Review the conflict and provide an override reason.",
          ),
        );
      } else {
        setMessage(errorText(e, t("Unable to save. Try again.")));
        if (!isAxiosError(e) || unconfirmedBookingWrite(e.response?.status))
          setUncertain(true);
      }
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  const retryPreview = () => {
    if (action === "CANCEL") void cancellation.refetch();
    else if (action === "NO_SHOW") void noShow.refetch();
    else void availability.refetch();
  };
  return (
    <Sheet
      title={t(action === "CANCEL" ? "Confirm cancellation" : action === "NO_SHOW" ? "Confirm no-show" : bookingActionLabels[action])}
      busy={busy}
      onClose={close}
      beforeClose={(dismiss) => requestLeave(() => dismiss())}
    >
      <Label>
        {booking.customer_name_snapshot} · {booking.service_name_snapshot}
      </Label>
      {!allowed || changed || loadError || uncertain ? (
        <Card>
          <Label accessibilityRole="alert">
            {t(
              uncertain
                ? "The result could not be confirmed. Refresh the booking before taking another action."
                : loadError && allowed && !changed
                  ? "Unable to load. Try again."
                  : "Booking details or access changed. Refresh before continuing.",
            )}
          </Label>
          <Button
            label={t("Refresh booking")}
            loading={refreshing}
            onPress={() => {
              const keepDraft = loadError && allowed && !changed && !uncertain;
              void reload()
                .then(() => { if (!keepDraft) close(); })
                .catch((e) =>
                  setMessage(errorText(e, t("Unable to load. Try again."))),
                );
            }}
          />
        </Card>
      ) : null}
      {action === "CANCEL" ? (
        <Muted>{t("The policy result is recorded for audit only. No payment is charged automatically.")}</Muted>
      ) : null}
      {action === "CANCEL" ? (
        <OptionPicker
          label={t("Who initiated the cancellation?")}
          value={initiator}
          disabled={controlsLocked}
          onChange={(v) => setInitiator(v as BookingCancellationInitiator)}
          options={[
            { value: "CUSTOMER_REQUEST", label: t("Customer request") },
            { value: "BUSINESS_DECISION", label: t("Business decision") },
            { value: "STAFF_OVERRIDE", label: t("Staff override") },
          ]}
        />
      ) : null}
      {previewBusy ? <LoadingState /> : null}
      {previewError ? (
        <>
          <Label accessibilityRole="alert">
            {errorText(previewError, t("Unable to load. Try again."))}
          </Label>
          <Button secondary label={t("Retry")} onPress={retryPreview} />
        </>
      ) : null}
      {action === "CANCEL" && cancellation.data && !previewError ? (
        <Card>
          {cancellation.data.enrollment_covered ? (
            <Muted>
              {t(
                enrollmentCreditLabel(
                  cancellation.data.enrollment_credit_effect,
                ),
              )}
            </Muted>
          ) : null}
          {row("Policy cancellation fee", cancellation.data.policy_fee_cents)}
          <Muted>
            {cancellation.data.tier
              ? t("{{tier}} - {{percent}} refundable", {
                  tier: cancellation.data.tier.label,
                  percent: new Intl.NumberFormat(locale, {
                    style: "percent",
                    maximumFractionDigits: 2,
                  }).format(cancellation.data.tier.refund_pct / 100),
                })
              : t("No cancellation tier applies.")}
          </Muted>
          {cancellation.data.deposit_paid_cents > 0 ? <>
          {row("Deposit paid", cancellation.data.deposit_paid_cents)}
          {row("Deposit retained", cancellation.data.deposit_retained_cents)}
          {row(
            "Deposit refund due",
            cancellation.data.deposit_refund_due_cents,
          )}
          {row("Credit toward fee", cancellation.data.deposit_credit_cents ? -cancellation.data.deposit_credit_cents : 0)}
          </> : null}
          {row("Additional fee to collect", cancellation.data.final_fee_cents)}
          {row(
            "Total cancellation cost",
            cancellation.data.total_cancellation_cost_cents,
            true,
          )}
          {cancellation.data.deposit_refund_due_cents > 0 ? (
            <Muted>
              {t(
                "Refunds must be processed separately. Cancelling does not issue a refund.",
              )}
            </Muted>
          ) : null}
        </Card>
      ) : null}
      {action === "NO_SHOW" && noShow.data && !previewError ? (
        <>
          {!noShow.data.enrollment_covered ? (
            <ToggleField
              label={t("Waive no-show fee")}
              value={waive}
              disabled={controlsLocked}
              onChange={setWaive}
            />
          ) : null}
          <Card>
            {row("Policy fee", noShow.data.fee_cents)}
            <Muted>
              {t("Source")}: {t(noShowSourceLabels[noShow.data.fee_source] ?? "Not recorded")}
            </Muted>
            {noShow.data.deposit_paid_cents > 0 ? <>
            {row("Deposit paid", noShow.data.deposit_paid_cents)}
            {row(
              "Deposit retained",
              waive ? 0 : noShow.data.deposit_retained_cents,
            )}
            {row(
              "Deposit refund due",
              waive
                ? noShow.data.deposit_paid_cents
                : noShow.data.deposit_refund_due_cents,
            )}
            {row(
              "Credit toward fee",
              waive || !noShow.data.deposit_credit_cents ? 0 : -noShow.data.deposit_credit_cents,
            )}
            </> : null}
            {row(
              "Additional fee to collect",
              waive ? 0 : noShow.data.additional_fee_cents,
            )}
            {row(
              "Total no-show cost",
              waive ? 0 : noShow.data.total_no_show_cost_cents,
              true,
            )}
            {noShow.data.enrollment_covered ? (
              <Muted>
                {t(enrollmentCreditLabel(noShow.data.enrollment_credit_effect))}
              </Muted>
            ) : null}
            <Muted>
              {t(
                waive
                  ? "Refunds must be processed separately. Waiving a fee does not issue a refund."
                  : noShow.data.additional_fee_cents === 0
                    ? noShow.data.deposit_retained_cents > 0
                      ? "The retained deposit fully covers the fee; no additional charge is queued."
                      : "No additional fee is due."
                    : noShow.data.automatic_collection_requested &&
                        noShow.data.has_authorized_card
                      ? "Only the additional fee after deposit credit is queued to the authorized saved card."
                      : "Only the additional fee after deposit credit remains due for manual collection or an online payment request.",
              )}
            </Muted>
          </Card>
        </>
      ) : null}
      {action === "RESCHEDULE" ? (
        <>
          <DateField
            label={t("Date")}
            value={date}
            disabled={controlsLocked}
            onChange={(v) => {
              if (!controlsLocked) {
                setDate(v);
                setSlot("");
                setConflict(false);
                setMessage("");
              }
            }}
          />
          <Muted>
            {t("Times shown in {{timezone}}", {
              timezone: booking.branch_timezone_snapshot,
            })}
          </Muted>
          <OptionPicker
            label={t("Worker")}
            value={worker}
            disabled={controlsLocked || availability.isFetching || !!availability.error}
            onChange={(v) => {
              setWorker(v);
              setSlot("");
              setConflict(false);
              setMessage("");
            }}
            options={(availability.data?.workers ?? []).map((w) => ({
              value: w.id,
              label: w.name,
            }))}
          />
          <OptionPicker
            label={t("Choose an available time")}
            value={slot}
            initialValue={booking.starts_at}
            disabled={controlsLocked || availability.isFetching || !!availability.error}
            onChange={(v) => {
              setSlot(v);
              setConflict(false);
              setMessage("");
            }}
            options={(availability.data?.slots ?? [])
              .filter((s) => s.worker.id === worker)
              .map((s) => ({
                value: s.starts_at,
                label:
                  new Intl.DateTimeFormat(locale, {
                    timeStyle: "short",
                    timeZone: booking.branch_timezone_snapshot,
                  }).format(new Date(s.starts_at)) +
                  (s.requires_closing_override
                    ? ` · ${t("Extends past closing")}`
                    : ""),
              }))}
          />
          {!availability.isFetching &&
          !availability.error &&
          !availability.data?.slots.some((s) => s.worker.id === worker) ? (
            <Muted>
              {t(
                "No available times on this date. Choose another date or worker.",
              )}
            </Muted>
          ) : null}
          {worker ? <WeekAvailability
            orgId={org.id} userId={user.id} bookingId={booking.id}
            branchId={booking.branch_id} serviceId={booking.service_id}
            workerId={worker} date={date}
            disabled={controlsLocked}
            onChange={(nextDate) => { setDate(nextDate); setSlot(""); setConflict(false); setMessage(""); }}
          /> : null}
          {selected && !availability.error && !availability.isFetching ? (
            <Card>
              <Label>
                {selected.worker.name} · {selected.duration_minutes} {t("min")}
              </Label>
              <Label>{money(selected.price_cents)}</Label>
              {selected.requires_closing_override ? (
                <Muted>
                  {t(
                    "This appointment or its cleanup extends past closing. A reason is required.",
                  )}
                </Muted>
              ) : null}
            </Card>
          ) : null}
        </>
      ) : null}
      {action === "ARRIVED" ? (
        <View style={{gap:12}}>
        {permits(org,["RECORD_PAYMENT"]) && <ToggleField label={t("Apply paid no-show fee to this appointment")} value={applyFee} onChange={setApplyFee} disabled={controlsLocked} />}
        {permits(org,["RECORD_PAYMENT"]) && <Muted>
          {t(
            "The fee stays separate unless you choose to apply it. Applying it reduces the appointment balance without another charge, with tax included in the credit.",
          )}
        </Muted>}
        </View>
      ) : null}
      {reasonRequired || action === "RESCHEDULE" ? (
        <Field
          label={t(reasonRequired ? "Reason (required)" : "Reason (optional)")}
          value={reason}
          onChangeText={setReason}
          editable={!controlsLocked}
          multiline
          maxLength={500}
        />
      ) : null}
      {action === "CANCEL" && initiator === "STAFF_OVERRIDE" ? (
        <Field
          label={t("Override reason (required)")}
          value={overrideReason}
          onChangeText={setOverrideReason}
          editable={!controlsLocked}
          multiline
          maxLength={500}
        />
      ) : null}
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      <Button
        variant={action === "CANCEL" ? "danger" : "primary"}
        label={t(
          action === "RESCHEDULE"
            ? selected?.requires_closing_override || conflict
              ? "Reschedule anyway"
              : "Save new time"
            : action === "CANCEL"
              ? "Confirm cancellation"
              : action === "NO_SHOW"
                ? "Confirm no-show"
                : bookingActionLabels[action],
        )}
        disabled={disabled}
        loading={busy}
        onPress={() => void submit()}
      />
      <Button
        secondary
        label={t("Keep booking unchanged")}
        disabled={busy}
        onPress={() => requestLeave(close)}
      />
    </Sheet>
  );
}

function enrollmentCreditLabel(
  effect: BookingCancellationPreview["enrollment_credit_effect"],
) {
  return {
    NONE: "No cash fee. No visit credit will be deducted.",
    RETAINED: "No cash fee. The visit credit will remain used.",
    RETURNED: "No cash fee. The visit credit will be returned to its original enrollment cycle.",
    REFUND_DUE: "The course bill will be adjusted. Any refundable payment share must be refunded separately; this visit cannot be reused.",
  }[effect];
}
