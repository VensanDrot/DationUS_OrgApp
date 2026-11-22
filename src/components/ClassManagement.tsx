import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { loadReservationEnrollments, searchReservationEnrollments } from "../lib/enrollmentChoices";
import { usePreferences } from "../lib/preferences";
import { ClassActivity } from "./ClassActivity";
import { StatusBadge } from "./StatusBadge";
import { EnrollmentDirectoryRow } from "./EnrollmentDirectoryRow";
import { useTheme } from "../design/theme";
import { AlertTriangle, Ellipsis, Plus, CalendarClock, XCircle, UsersRound } from "lucide-react-native";
import { SheetPresence } from "./SheetPresence";
import { View, useWindowDimensions } from "react-native";
import { ResponsiveFields } from "./ResponsiveFields";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { LocalValidationError } from "../lib/validationError";
import {
  weeklyPatternOccurrences,
  type WeeklySlot,
} from "../lib/classSchedule";
import { allCalendarPages } from "../lib/bookingCalendar";
import type { Paginated } from "../types/pagination.types";
import { useNow } from "../hooks/useNow";
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { Button, Card, Label, Muted } from "./ui";
import { Field } from "./Field";
import { Sheet } from "./Sheet";
import { DateField } from "./DateField";
import { TimeField } from "./TimeField";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { ApiChoice, type EntityChoice } from "./ApiChoice";
import { Choice, type ChoiceItem } from "./Choice";
import { FormSheet, type FormField } from "./FormSheet";
import { ActionFeedback } from "./ActionFeedback";
import { Pagination } from "./ListControls";
import { ErrorState, EmptyState } from "./PageElements";
import { LoadingState } from "./LoadingState";
import type { ServiceListItem, ServiceDetail } from "../types/service.types";
import type { BranchSummary } from "../types/branch.types";
import type {
  ClassSessionDetail,
  ClassSessionList,
} from "../types/class-session.types";
import type {
  ClassEnrollment,
  ClassEnrollmentList,
} from "../types/class-enrollment.types";

function CustomerChoice({
  value,
  onChange,
  disabled,
}: {
  value: ChoiceItem | null;
  onChange: (v: ChoiceItem) => void;
  disabled: boolean;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!;
  return (
    <Choice
      label={t("Customer")}
      value={value}
      onChange={onChange}
      disabled={disabled}
      minSearchLength={2}
      queryKey={["org", org.id, "customer-search"]}
      load={async (search) => {
        const { data } = await api.get<
          { id: string; first_name: string; last_name: string | null; email?: string | null; phone?: string | null }[]
        >(`/orgs/${org.id}/customers/search`, { params: { q: search } });
        return {
          items: data.map((r) => ({
            id: r.id,
            label: [r.first_name, r.last_name].filter(Boolean).join(" "),
            detail: r.email || r.phone || t("No contact details"),
          })),
          has_more: false,
        };
      }}
    />
  );
}
function wallTime(value: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const get = (key: string) => parts.find((p) => p.type === key)?.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
const reasonField: FormField = {
  key: "reason",
  label: "Reason",
  required: true,
  maxLength: 1000,
  minLength: 3,
};

export function ClassActions({
  session: s,
  inlineSettings = false,
  disabled = false,
  onRetry,
}: {
  session: ClassSessionDetail;
  inlineSettings?: boolean;
  disabled?: boolean;
  onRetry?: () => void;
}) {
  const t = useT(),{colors}=useTheme(),
    org = useOrganization((x) => x.organization)!,
    [mode, setMode] = useState<"edit" | "move" | "cancel" | "reserve" | "actions" | null>(
      null,
    ),
    [result, setResult] = useState<{ message: string; failed: boolean } | null>(null);
  const locale = usePreferences(state => state.locale);
  const timeFormat = new Intl.DateTimeFormat(locale, { timeZone: s.branch.timezone, hour: "numeric", minute: "2-digit" });
  const url = `/orgs/${org.id}/class-sessions/${s.id}`,
    local = wallTime(s.starts_at, s.branch.timezone);
  const payments = (s.bookings ?? []).flatMap(booking => booking.payments ?? []);
  const stripeCollected = (payment: typeof payments[number]) => payment.provider === "STRIPE" && (payment.channel === "ONLINE_CHECKOUT" || payment.channel === "TERMINAL");
  const refundableStripeCount = payments.filter(payment => stripeCollected(payment) && payment.amount_cents > payment.refunded_by.reduce((sum, refund) => sum + refund.amount_cents, 0)).length;
  const manualPaymentCount = payments.filter(payment => !stripeCollected(payment)).length;
  const fields: FormField[] =
    mode === "edit"
      ? [
          {
            key: "capacity",
            label: "Capacity",
            type: "number",
            initial: String(s.capacity),
            helperText: "Capacity must be a whole number from 2 to 10,000.",
            required: true,
          },
          {
            key: "minimum_attendees",
            label: "Minimum attendance",
            type: "number",
            initial: String(s.minimum_attendees),
            required: true,
          },
          {
            key: "booking_cutoff_minutes",
            label: "Close bookings before class starts (minutes)",
            helperText: "0 = accept bookings until the class starts. 30 = close bookings 30 minutes before it starts.",
            type: "number",
            initial: String(s.booking_cutoff_minutes),
            required: true,
          },
          {
            key: "notes",
            label: "Notes",
            initial: s.notes ?? "",
            maxLength: 1000,
          },
        ]
      : [
          ...(mode === "move"
            ? [
                {
                  key: "date",
                  label: "Date",
                  type: "date" as const,
                  initial: local.slice(0, 10),
                  required: true,
                },
                {
                  key: "time",
                  label: "Time",
                  helperText: t("The end time remains {{minutes}} minutes later. Every assigned master is rechecked for overlap before saving.", { minutes: s.duration_minutes }),
                  type: "time" as const,
                  initial: local.slice(11),
                  required: true,
                },
              ]
            : []),
          ...(mode === "cancel" && refundableStripeCount > 0 && permits(org, ["MANAGE_BILLING"])
            ? [
                {
                  key: "refund_stripe_payments",
                  checkPanel: true,
                  label: t("Refund {{count}} Stripe payment(s)", { count: refundableStripeCount }),
                  helperText: "Refunds use each original payment and keep their provider reconciliation trail.",
                  type: "check" as const,
                  initial: true,
                },
              ]
            : []),
          { ...reasonField, label: mode === "move" ? "Reason for moving" : "Reason for cancellation", placeholder: "Weather, instructor unavailable, venue change…" },
          {
            key: "custom_message",
            label: "Message to attendees",
            multiline: true,
            placeholder: "Add context, alternatives, or the next steps attendees should follow.",
            maxLength: 2000,
          },
          {
            key: "notify_attendees",
            label: "Email every attendee",
            checkPanel: true,
            helperText: "Includes the standard calendar update or cancellation plus your custom message.",
            type: "check",
            initial: true,
          },

        ];
  return (
    <>
      <View style={{ gap: 20 }}>
        {inlineSettings?<View style={{padding:16,borderWidth:1,borderColor:colors.border,borderRadius:12,backgroundColor:colors.surface,flexDirection:"row",alignItems:"center",gap:12}}>
         <View style={{flex:1,gap:4}}><Label style={{fontSize:14,fontWeight:"600"}}>{s.booked_spots}/{s.capacity} {t("reserved")}</Label><Muted style={{fontSize:12}}>{s.workers.map(w=>(w.worker.user.first_name+" "+w.worker.user.last_name).trim()).join(", ")||s.worker_name_snapshot}</Muted>{s.status!=="SCHEDULED"?<StatusBadge status={s.status}/>:null}</View>
         {s.status==="SCHEDULED"&&(permits(org,["UPDATE_BOOKING"])||permits(org,["CANCEL_BOOKING"]))?<Button disabled={disabled} size="sm" variant="ghost" label="" accessibilityLabel={t("Class actions")} leading={<Ellipsis size={20} color={colors.text}/>} onPress={()=>setMode("actions")}/>:null}
        </View>:null}
        {!inlineSettings?<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {result ? <Label accessibilityRole="alert" style={{ color: result.failed ? colors.danger : colors.text }}>{result.message}</Label> : null}
          {s.status === "SCHEDULED" ? (
            <>
              {permits(org, ["CREATE_BOOKING"]) ? (
                <Button disabled={disabled}
                  label={t("Reserve attendee")}
                  onPress={() => setMode("reserve")}
                />
              ) : null}
              {permits(org, ["UPDATE_BOOKING"]) ? (
                <>
                  {!inlineSettings ? (
                    <Button disabled={disabled}
                      variant="outline"
                      label={t("Edit session")}
                      onPress={() => setMode("edit")}
                    />
                  ) : null}
                  <Button disabled={disabled}
                    variant="outline"
                    label={t("Reschedule")}
                    onPress={() => setMode("move")}
                  />
                </>
              ) : null}
              {permits(org, ["CANCEL_BOOKING"]) ? (
                <Button disabled={disabled}
                  variant="outline"
                  label={t("Cancel class")}
                  onPress={() => setMode("cancel")}
                />
              ) : null}
            </>
          ) : null}
        </View>:null}
        {inlineSettings ? (
          <ClassCapacity
            key={s.id}
            session={s}
            disabled={disabled}
          />
        ) : null}
        {inlineSettings?<><ClassActivity events={s.events}/>{result?<Label accessibilityRole="alert" style={{ color: result.failed ? colors.danger : colors.text }}>{result.message}</Label>:null}<View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:8}}>
         <Label accessibilityRole="header" style={{fontSize:16,fontWeight:"600"}}>{t("Attendees")}</Label>
         <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:12}}><Muted style={{fontSize:14}}>{s.booked_spots}/{s.capacity} {t("reserved")}</Muted>
         {s.status==="SCHEDULED"&&permits(org,["CREATE_BOOKING"])&&(!s.series||s.series.billing_mode==="PER_SESSION"||permits(org,["VIEW_BILLING"]))?<Button disabled={disabled} size="sm" variant="secondary" leading={<Plus size={16} color={colors.text}/>} label={t("Reserve attendee")} onPress={()=>setMode("reserve")}/>:null}</View>
        </View></>:null}
      </View>
      <SheetPresence>{mode==="actions"?<Sheet title={t("Class actions")} onClose={()=>setMode(null)}>{dismiss=><>
       {permits(org,["UPDATE_BOOKING"])?<Button disabled={disabled} variant="ghost" label={t("Move one occurrence")} leading={<CalendarClock size={18} color={colors.text}/>} onPress={()=>dismiss(()=>setMode("move"))}/>:null}
       {permits(org,["CANCEL_BOOKING"])?<Button disabled={disabled} variant="ghost" textColor={colors.danger} label={t("Cancel this class")} leading={<XCircle size={18} color={colors.danger}/>} onPress={()=>dismiss(()=>setMode("cancel"))}/>:null}
      </>}</Sheet>:mode === "reserve" ? (
        <ReserveAttendee disabled={disabled} onRetry={onRetry} session={s} onClose={() => setMode(null)} />
      ) : mode ? (
        <FormSheet
          disabled={disabled}
          key={mode}
          title={
            mode === "edit"
              ? "Edit session"
              : mode === "move"
                ? "Move one class"
                : "Cancel this class"
          }
          description={disabled ? t("Unable to load. Try again.") : mode === "edit" ? undefined : `${s.service_name_snapshot} · ${timeFormat.format(new Date(s.starts_at))} – ${timeFormat.format(new Date(s.ends_at))} · ${t("Attendees: {{count}}", { count: s.booked_spots })}`}
          cancelLabel={mode === "edit" ? undefined : "Keep current class"}
          submitLabel={mode === "edit" ? undefined : mode === "move" ? "Move this occurrence" : "Cancel class and notify"}
          summary={<>{disabled && onRetry ? <Button label={t("Retry")} variant="outline" onPress={onRetry} /> : null}{mode === "edit" ? null : <View style={{ padding: 16, borderRadius: 12, gap: 4, backgroundColor: mode === "move" ? colors["brand-subtle"] : colors["warning-subtle"] }}>
            <Label style={{ fontWeight: "600" }}>{t(mode === "move" ? "This occurrence only" : "This cancels every reservation in this occurrence.")}</Label>
            <Muted style={{ fontSize: 14 }}>{mode === "move" ? t("The recurring timetable does not change. Next week and every later class stay at their usual day and time.") : `${t("Visit-pack reservations are released. Cancelled course sessions are listed for refund under Enrollments. Course refunds must be issued separately; this selection refunds individual booking payments only;")} ${manualPaymentCount ? t("Manual payments requiring a returned payment and refund record: {{count}}.", { count: manualPaymentCount }) : t("no manual payment refunds need review.")}`}</Muted>
          </View>}</>}
          fields={fields}
          permissions={[
            mode === "cancel" ? "CANCEL_BOOKING" : "UPDATE_BOOKING",
          ]}
          onClose={() => setMode(null)}
          write={async (v) => {
            if (disabled) throw new LocalValidationError(t("Unable to load. Try again."));
            if (mode === "edit") {
              const capacity = Number(v.capacity),
                minimum = Number(v.minimum_attendees),
                cutoff = Number(v.booking_cutoff_minutes);
              if (
                !Number.isInteger(capacity) ||
                capacity < Math.max(2, s.booked_spots + s.held_spots) ||
                capacity > 10000 ||
                !Number.isInteger(minimum) ||
                minimum < 1 ||
                minimum > capacity ||
                !Number.isInteger(cutoff) ||
                cutoff < 0 ||
                cutoff > 525600
              )
                throw new LocalValidationError(
                  t("Capacity must be a whole number from 2 to 10,000.") + " " + t("Capacity cannot be lower than reserved and held places.") + " " + t("Check capacity, attendance, and cutoff values."),
                );
              return api.patch(url, {
                capacity,
                minimum_attendees: minimum,
                booking_cutoff_minutes: cutoff,
                notes: v.notes,
              });
            }
            if (String(v.reason).trim().length < 3)
              throw new LocalValidationError(
                t("Enter a reason of at least 3 characters."),
              );
            const response = await api.post(
              `${url}/${mode === "move" ? "reschedule" : "cancel"}`,
              {
                reason: String(v.reason).trim(),
                custom_message: v.custom_message || undefined,
                notify_attendees: v.notify_attendees,
                ...(mode === "move"
                  ? { starts_at: `${v.date}T${v.time}` }
                  : { refund_stripe_payments: !!v.refund_stripe_payments }),
              },
            );
            if (mode === "cancel") {
              const r = response.data.refunds;
              setResult({
                message: r
                  ? `${t("Class cancelled")}. ${t("Refunds queued: {{pending}}. Completed: {{completed}}. Failed: {{failed}}. Review manual payments separately.", r)}`
                  : t("Class cancelled"),
                failed: !!r && r.failed > 0,
              });
            }
            return response;
          }}
        />
      ) : null}</SheetPresence>
    </>
  );
}
function ReserveAttendee({
  session: s,
  onClose,
  disabled = false,
  onRetry,
}: {
  session: ClassSessionDetail;
  disabled?: boolean;
  onRetry?: () => void;
  onClose: () => void;
}) {
  const { dark, colors } = useTheme();
  const t = useT(),
    action = useWorkspaceAction(["CREATE_BOOKING"]),
    [customer, setCustomer] = useState<ChoiceItem | null>(null),
    [enrollment, setEnrollment] = useState<ClassEnrollment | null>(null),
    [override, setOverride] = useState(false),
    [confirm, setConfirm] = useState(false);
  const covered = !!s.series && s.series.billing_mode !== "PER_SESSION",
    locked = disabled || action.busy || action.uncertain;
  const eligible = useQuery({
    queryKey: ["org", action.org.id, "reservation-enrollments", s.id, s.branch_id, s.service_id, s.series?.id],
    enabled: covered,
    queryFn: () => loadReservationEnrollments(async (page) => {
      const { data } = await api.get<ClassEnrollmentList>(`/orgs/${action.org.id}/class-enrollments`, {
        params: { branch_id: s.branch_id, service_id: s.service_id, status: "ACTIVE", page, page_size: 50 },
      });
      return data;
    }, { branchId: s.branch_id, serviceId: s.service_id, courseId: s.series?.billing_mode === "COURSE" ? s.series.id : undefined }),
  });
  const noEnrollments = covered && eligible.isSuccess && !eligible.isFetching && eligible.data.length === 0;
  return (
    <Sheet title={t("Reserve attendee")} busy={action.busy} onClose={onClose}>
      {disabled ? <Label accessibilityRole="alert">{t("Unable to load. Try again.")}</Label> : null}
      {disabled && onRetry ? <Button label={t("Retry")} variant="outline" disabled={action.busy} onPress={onRetry} /> : null}
      <Muted>
        {s.service_name_snapshot} · {t("Spots available: {{count}}", { count: s.available_spots })}
      </Muted>
      {covered ? (
        <Choice
          label={`${t("Active enrollment")} *`}
          placeholder={t(noEnrollments ? "No eligible active enrollments" : "Choose customer enrollment")}
          value={
            enrollment
              ? {
                  id: enrollment.id,
                  label: `${enrollment.customer.first_name} ${enrollment.customer.last_name ?? ""}`,
                }
              : null
          }
          disabled={locked || eligible.isPending || !!eligible.error || noEnrollments}
          queryKey={["org", action.org.id, "eligible-enrollments", s.id, eligible.dataUpdatedAt]}
          onChange={(v) => {
            setEnrollment(
              (v as ChoiceItem & { record: ClassEnrollment }).record,
            );
            setConfirm(false);
          }}
          load={async (search, page) => {
            const result = searchReservationEnrollments(eligible.data ?? [], search, page);
            return {
              ...result,
              items: result.items.map((e) => ({
                id: e.id,
                label: `${e.customer.first_name} ${e.customer.last_name ?? ""}`.trim(),
                detail: e.credits_granted == null
                  ? t("unlimited visits")
                  : t("Visits left: {{count}}", { count: Math.max(0, e.credits_granted - e.credits_used - e.refunded_visits) }),
                record: e,
              })),
            };
          }}
        />
      ) : (
        <CustomerChoice
          value={customer}
          onChange={(v) => {
            setCustomer(v);
            setConfirm(false);
          }}
          disabled={locked}
        />
      )}
      {covered && eligible.isFetching ? <LoadingState /> : null}
      {covered && eligible.error && !eligible.isFetching ? (
        <Card style={{ alignItems: "center", borderColor: colors.danger, backgroundColor: colors["danger-subtle"], paddingVertical: 32 }}>
          <AlertTriangle size={24} color={colors.danger} />
          <Label accessibilityRole="alert" style={{ textAlign: "center", fontWeight: "600" }}>{t("Unable to load. Try again.")}</Label>
          <Muted style={{ textAlign: "center" }}>{t("Check your connection and try again.")}</Muted>
          <Button secondary label={t("Try again")} onPress={() => void eligible.refetch()} />
        </Card>
      ) : null}
      {noEnrollments ? <View style={{ borderWidth: 1, borderColor: dark ? "#78350f" : "#fcd34d", backgroundColor: dark ? "rgba(69, 26, 3, 0.3)" : "#fffbeb", borderRadius: 12, padding: 12 }}><Label style={{ color: dark ? "#fde68a" : "#78350f" }}>{t(s.series?.billing_mode === "COURSE" ? "Enroll and activate the customer for this course before reserving a visit." : s.series?.billing_mode === "VISIT_PACK" ? "Enroll and activate the customer for this visit pack before reserving a visit." : "Enroll and activate the customer for this membership before reserving a visit.")}</Label></View> : null}
      {covered && enrollment ? (
        <Card>
          <Label style={{ fontWeight: "600" }}>{`${enrollment.customer.first_name} ${enrollment.customer.last_name ?? ""}`.trim()}</Label>
          <Muted>{enrollment.credits_granted == null ? t("unlimited visits") : t("Visits left: {{count}}", { count: Math.max(0, enrollment.credits_granted - enrollment.credits_used - enrollment.refunded_visits) })}</Muted>
          <Muted>{t("This visit is covered by the enrollment and will not create a separate payment trail.")}</Muted>
        </Card>
      ) : null}
      {!covered && customer ? (
        <Muted>{t("This is a per-class reservation. Any amount due stays on the booking payment ledger.")}</Muted>
      ) : null}
      <CheckField
        label={t(
          "Allow booking even if this class is full. My action will be recorded.",
        )}
        value={override}
        onChange={(v) => {
          setOverride(v);
          setConfirm(false);
        }}
        disabled={locked}
      />
      <CheckField
        label={t("I confirm the details above.")}
        value={confirm}
        onChange={setConfirm}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button secondary label={t("Cancel")} disabled={action.busy} onPress={onClose} />
      <Button
        label={t("Reserve spot")}
        loading={action.busy}
        disabled={locked || !confirm || !(covered ? enrollment && !eligible.isFetching && !eligible.error && eligible.data?.some(e => e.id === enrollment.id) : customer)}
        onPress={() =>
          !locked && void action
            .run(() =>
              api.post(`/orgs/${action.org.id}/bookings`, {
                branch_id: s.branch_id,
                service_id: s.service_id,
                worker_id: s.lead_worker_id,
                starts_at: s.starts_at,
                class_session_id: s.id,
                class_enrollment_id: covered ? enrollment?.id : undefined,
                customer_id: covered ? enrollment?.customer_id : customer?.id,
                payment_timing: "PAY_ON_COMPLETION",
                record_payment: false,
                addon_ids: [],
                allow_capacity_override: override,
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
function ScheduleContainer({
  embedded,
  title,
  busy,
  onClose,
  children,
}: {
  embedded: boolean;
  title: string;
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return embedded ? (
    <Card>{children}</Card>
  ) : (
    <Sheet title={title} busy={busy} onClose={onClose}>
      {children}
    </Sheet>
  );
}
export function ClassScheduler({
  onClose,
  embedded = false,
}: {
  onClose: () => void;
  embedded?: boolean;
}) {
  const [step, setStep] = useState(1);
  const { width } = useWindowDimensions();
  const t = useT(),
    action = useWorkspaceAction(["CREATE_BOOKING"]),
    [branch, setBranch] = useState<EntityChoice | null>(null),
    [service, setService] = useState<EntityChoice | null>(null),
    [lead, setLead] = useState<ChoiceItem | null>(null),
    [assistants, setAssistants] = useState<ChoiceItem[]>([]),
    [date, setDate] = useState(format(new Date(), "yyyy-MM-dd")),
    [time, setTime] = useState("09:00"),
    [mode, setMode] = useState("ONCE"),
    [weeklySlots, setWeeklySlots] = useState<WeeklySlot[]>([
      { id: "first", weekday: 1, time: "09:00" },
    ]),
    [count, setCount] = useState("1"),
    [dates, setDates] = useState<{ date: string; time: string }[]>([]),
    [capacity, setCapacity] = useState("8"),
    [minimum, setMinimum] = useState("1"),
    [cutoff, setCutoff] = useState("0"),
    [notes, setNotes] = useState(""),
    [series, setSeries] = useState(""),
    [confirm, setConfirm] = useState(false);
  const base = `/orgs/${action.org.id}`,
    locked = action.busy || action.uncertain;
  const detail = useQuery({
    queryKey: ["org", action.org.id, "class-service", service?.id],
    enabled: !!service,
    queryFn: async ({ signal }) =>
      (
        await api.get<ServiceDetail>(`${base}/services/${service!.id}`, {
          signal,
        })
      ).data,
  });
  const branchWorkers = useQuery({
    queryKey: ["org", action.org.id, "class-branch-workers", branch?.id],
    enabled: !!branch,
    queryFn: ({ signal }) =>
      allCalendarPages(
        async (page) =>
          (
            await api.get<Paginated<{ id: string }>>(
              `${base}/branches/${branch!.id}/workers`,
              { signal, params: { page, pageSize: 100, status: "active" } },
            )
          ).data,
      ),
  });
  const instructors = (detail.data?.service_workers ?? [])
    .filter(
      (w) =>
        w.is_active &&
        w.worker.is_active &&
        branchWorkers.data?.some((b) => b.id === w.worker_id) &&
        (!w.branch_id || w.branch_id === branch?.id),
    )
    .map((w) => ({
      id: w.worker_id,
      label: `${w.worker.user.first_name} ${w.worker.user.last_name}`,
    }));
  const unique = [...new Map(instructors.map((w) => [w.id, w])).values()];
  const integer = (v: string, min: number, max: number) =>
    Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
  const occurrences =
    mode === "WEEKLY_PATTERN" && integer(count, 1, 52)
      ? weeklyPatternOccurrences(date, Number(count), weeklySlots)
      : mode === "CUSTOM"
        ? dates.map((d) => ({ starts_at: `${d.date}T${d.time}` }))
        : mode === "DAILY" && integer(count, 1, 52)
          ? Array.from({ length: Number(count) }, (_, i) => {
              const day = new Date(`${date}T12:00:00Z`);
              day.setUTCDate(day.getUTCDate() + i);
              return { starts_at: `${day.toISOString().slice(0, 10)}T${time}` };
            })
          : undefined;
  const actualCount =
    mode === "ONCE" ? 1 : occurrences ? occurrences.length : Number(count);
  const valid =
    branch &&
    service &&
    lead &&
    unique.some((w) => w.id === lead.id) &&
    integer(capacity, 2, 10000) &&
    integer(minimum, 1, Number(capacity)) &&
    integer(cutoff, 0, 525600) &&
    !branchWorkers.isFetching &&
    !branchWorkers.error &&
    !detail.isFetching &&
    !detail.error &&
    assistants.length <= 19 &&
    assistants.every((a) => unique.some((w) => w.id === a.id)) &&
    (mode === "ONCE" || mode === "CUSTOM" || integer(count, 1, 52)) &&
    (!occurrences ||
      new Set(occurrences.map((o) => o.starts_at)).size ===
        occurrences.length) &&
    actualCount > 0 &&
    actualCount <= 366 &&
    (detail.data?.class_billing_mode !== "COURSE" ||
      actualCount === detail.data.class_sessions_per_cycle);
  const draft = JSON.stringify({
    branch,
    service,
    lead,
    assistants,
    date,
    time,
    mode,
    weeklySlots,
    count,
    dates,
    capacity,
    minimum,
    cutoff,
    notes,
    series,
  });
  useUnsavedChanges(
    branch || service || notes || series ? draft : null,
    action.busy,
  );
  const basicsValid = !!(
    branch &&
    service &&
    lead &&
    unique.some((w) => w.id === lead.id) &&
    !detail.isFetching &&
    !detail.error &&
    !branchWorkers.isFetching &&
    !branchWorkers.error
  );
  const timetableValid =
    actualCount > 0 &&
    actualCount <= 366 &&
    (!occurrences ||
      new Set(occurrences.map((o) => o.starts_at)).size ===
        occurrences.length) &&
    (detail.data?.class_billing_mode !== "COURSE" ||
      actualCount === detail.data.class_sessions_per_cycle);

  return (
    <ScheduleContainer
      embedded={embedded}
      title={t("Schedule classes")}
      busy={action.busy}
      onClose={onClose}
    >
      {embedded ? (
        <>
          <Button
            variant="ghost"
            label={t("Back to class calendar")}
            disabled={locked}
            onPress={() => requestLeave(onClose)}
          />
          <Label accessibilityRole="header">{t("Build a timetable")}</Label>
          <Muted>
            {t(
              "Pick a class program, then add one session, a repeating timetable, or different dates and times. Every occurrence remains independently editable.",
            )}
          </Muted>
          <ResponsiveFields columns={3} phoneColumns={3}>
            {["Program", "Dates & times", "Rules & review"].map((label, i) => (
              <Button
                key={label}
                variant={step === i + 1 ? "primary" : "secondary"}
                size="sm"
                label={width < 640 ? String(i + 1) : `${i + 1} · ${t(label)}`}
                accessibilityLabel={t(label)}
                disabled={
                  locked ||
                  (i > 0 && !basicsValid) ||
                  (i === 2 && !timetableValid)
                }
                onPress={() => setStep(i + 1)}
              />
            ))}
          </ResponsiveFields>
        </>
      ) : null}
      <View
        style={{ gap: 16, display: !embedded || step === 1 ? "flex" : "none" }}
      >
        <ResponsiveFields columns={3}>
          <ApiChoice
            label={t("Branch")}
            url={`${base}/branches`}
            params={{ is_active: true }}
            value={branch}
            onChange={(v) => {
              setBranch(v);
              setLead(null);
              setAssistants([]);
              setConfirm(false);
            }}
            disabled={locked}
          />
          <ApiChoice
            label={t("Class program")}
            url={`${base}/services`}
            params={{ booking_type: "CLASS", active: "active" }}
            value={service}
            onChange={(v) => {
              setService(v);
              setLead(null);
              setAssistants([]);
              setCapacity(String(v.record?.default_capacity ?? 8));
              setCount(String(v.record?.class_sessions_per_cycle ?? 1));
              setConfirm(false);
            }}
            disabled={locked}
          />
          {detail.error ? (
            <ErrorState
              message={errorText(detail.error, t("Unable to load. Try again."))}
              onRetry={() => void detail.refetch()}
            />
          ) : null}
          {branchWorkers.error ? (
            <ErrorState
              message={errorText(
                branchWorkers.error,
                t("Unable to load. Try again."),
              )}
              onRetry={() => void branchWorkers.refetch()}
            />
          ) : null}
          <OptionPicker
            label={t("Lead instructor")}
            value={lead?.id ?? ""}
            options={unique.map((w) => ({ value: w.id, label: w.label }))}
            disabled={locked || !branch || detail.isFetching}
            onChange={(id) => {
              setLead(unique.find((w) => w.id === id) ?? null);
              setAssistants((v) => v.filter((w) => w.id !== id));
              setConfirm(false);
            }}
          />
        </ResponsiveFields>
        <Label>{t("Additional instructors")}</Label>
        {unique
          .filter((w) => w.id !== lead?.id)
          .map((w) => (
            <CheckField
              key={w.id}
              label={w.label}
              value={assistants.some((a) => a.id === w.id)}
              disabled={locked}
              onChange={(checked) => {
                setAssistants((v) =>
                  checked ? [...v, w] : v.filter((a) => a.id !== w.id),
                );
                setConfirm(false);
              }}
            />
          ))}
      </View>
      <View
        style={{ gap: 16, display: !embedded || step === 2 ? "flex" : "none" }}
      >
        <Muted>{String(branch?.record?.timezone ?? "")}</Muted>
        <OptionPicker
          label={t("Repeat")}
          value={mode}
          options={[
            { value: "ONCE", label: t("Once") },
            { value: "DAILY", label: t("Daily") },
            { value: "WEEKLY", label: t("Weekly") },
            { value: "WEEKLY_PATTERN", label: t("Weekly pattern") },
            { value: "CUSTOM", label: t("Custom dates") },
          ]}
          onChange={(v) => {
            setMode(v);
            setConfirm(false);
          }}
          disabled={locked}
        />
        <DateField
          label={t("Date")}
          value={date}
          onChange={(v) => {
            setDate(v);
            setConfirm(false);
          }}
          disabled={locked}
        />
        <TimeField
          label={t("Time")}
          value={time}
          onChange={(v) => {
            setTime(v);
            setConfirm(false);
          }}
          disabled={locked}
        />
        {mode === "WEEKLY_PATTERN" ? (
          <>
            <Muted>
              {t(
                "The selected date identifies the first week. Choose each weekday and time for that week.",
              )}
            </Muted>
            {weeklySlots.map((slot, index) => (
              <Card key={slot.id}>
                <OptionPicker
                  label={t("Day")}
                  value={String(slot.weekday)}
                  disabled={locked}
                  options={[
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                  ].map((day, i) => ({ value: String(i), label: t(day) }))}
                  onChange={(v) => {
                    setWeeklySlots((rows) =>
                      rows.map((row, i) =>
                        i === index ? { ...row, weekday: Number(v) } : row,
                      ),
                    );
                    setConfirm(false);
                  }}
                />
                <TimeField
                  label={t("Time")}
                  value={slot.time}
                  disabled={locked}
                  onChange={(v) => {
                    setWeeklySlots((rows) =>
                      rows.map((row, i) =>
                        i === index ? { ...row, time: v } : row,
                      ),
                    );
                    setConfirm(false);
                  }}
                />
                <Button
                  label={t("Remove")}
                  variant="outline"
                  disabled={locked || weeklySlots.length === 1}
                  onPress={() => {
                    setWeeklySlots((rows) =>
                      rows.filter((_, i) => i !== index),
                    );
                    setConfirm(false);
                  }}
                />
              </Card>
            ))}
            <Button
              label={t("Add time")}
              variant="outline"
              disabled={locked || weeklySlots.length >= 7}
              onPress={() => {
                setWeeklySlots((rows) => [
                  ...rows,
                  { id: String(Math.random()), weekday: 1, time: "09:00" },
                ]);
                setConfirm(false);
              }}
            />
          </>
        ) : null}
        {mode === "CUSTOM" ? (
          <>
            <Button
              label={t("Add date")}
              variant="outline"
              disabled={
                locked ||
                dates.length >= 366 ||
                dates.some((d) => d.date === date && d.time === time)
              }
              onPress={() => {
                setDates((v) =>
                  [...v, { date, time }].sort((a, b) =>
                    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
                  ),
                );
                setConfirm(false);
              }}
            />
            {dates.map((d, i) => (
              <Button
                key={`${d.date}T${d.time}`}
                variant="outline"
                label={`${d.date} ${d.time} · ${t("Remove")}`}
                disabled={locked}
                onPress={() => {
                  setDates((v) => v.filter((_, n) => n !== i));
                  setConfirm(false);
                }}
              />
            ))}
          </>
        ) : mode !== "ONCE" ? (
          <Field
            label={t("Number of sessions")}
            keyboardType="number-pad"
            value={count}
            editable={!locked}
            onChangeText={(v) => {
              setCount(v);
              setConfirm(false);
            }}
          />
        ) : null}
        {detail.data?.class_billing_mode === "COURSE" ? (
          <Muted>
            {t("Course sessions")}: {detail.data.class_sessions_per_cycle}
          </Muted>
        ) : null}
      </View>
      <View
        style={{ gap: 16, display: !embedded || step === 3 ? "flex" : "none" }}
      >
        <ResponsiveFields columns={3}>
          {(
            [
              { label: "Capacity", value: capacity, set: setCapacity },
              { label: "Minimum attendance", value: minimum, set: setMinimum },
              {
                label: "Close bookings before class starts (minutes)",
                value: cutoff,
                set: setCutoff,
              },
            ] as const
          ).map((f) => (
            <Field
              key={f.label}
              label={t(f.label)}
              helperText={f.label === "Capacity" ? t("Capacity must be a whole number from 2 to 10,000.") : f.label === "Close bookings before class starts (minutes)" ? t("0 = accept bookings until the class starts. 30 = close bookings 30 minutes before it starts.") : undefined}
              value={f.value}
              onChangeText={(v) => {
                f.set(v);
                setConfirm(false);
              }}
              keyboardType="number-pad"
              editable={!locked}
            />
          ))}
        </ResponsiveFields>
        <Field
          label={t("Series name")}
          value={series}
          onChangeText={(v) => {
            setSeries(v);
            setConfirm(false);
          }}
          maxLength={255}
          editable={!locked}
        />
        <Field
          label={t("Notes")}
          value={notes}
          onChangeText={(v) => {
            setNotes(v);
            setConfirm(false);
          }}
          maxLength={1000}
          editable={!locked}
        />
        <Muted>
          {t("Sessions to create")}: {actualCount}
        </Muted>
        <CheckField
          label={t("I confirm the details above.")}
          value={confirm}
          onChange={setConfirm}
          disabled={locked}
        />
        <ActionFeedback action={action} />
        <Button
          label={t("Schedule classes")}
          loading={action.busy}
          disabled={!valid || !confirm || locked}
          onPress={() =>
            void action
              .run(() =>
                api.post(`${base}/class-sessions`, {
                  branch_id: branch!.id,
                  service_id: service!.id,
                  lead_worker_id: lead!.id,
                  assistant_worker_ids: assistants.map((w) => w.id),
                  starts_at: `${date}T${time}`,
                  capacity: Number(capacity),
                  minimum_attendees: Number(minimum),
                  booking_cutoff_minutes: Number(cutoff),
                  repeat_weekly_count: mode === "WEEKLY" ? Number(count) : 1,
                  occurrences,
                  notes: notes.trim() || undefined,
                  series_name: series.trim() || undefined,
                }),
              )
              .then((r) => {
                if (r) onClose();
              })
          }
        />
      </View>
      {embedded && step < 3 ? (
        <View
          style={{ flexDirection: "row", gap: 12, justifyContent: "flex-end" }}
        >
          {step > 1 ? (
            <Button
              variant="secondary"
              label={t("Back")}
              disabled={locked}
              onPress={() => setStep((n) => n - 1)}
            />
          ) : null}
          <Button
            label={t("Continue")}
            disabled={locked || !basicsValid || (step === 2 && !timetableValid)}
            onPress={() => setStep((n) => n + 1)}
          />
        </View>
      ) : null}
    </ScheduleContainer>
  );
}
export function EnrollmentDirectory() {
  const t = useT(), {colors} = useTheme(), org = useOrganization(s => s.organization)!;
  const [page, setPage] = useState(1);
  const q = usePaginatedQuery({queryKey: ["org", org.id, "enrollment-directory", page], queryFn: async ({signal}) =>
    (await api.get<ClassEnrollmentList>(`/orgs/${org.id}/class-enrollments`, {params:{page,page_size:30},signal})).data}, page, setPage, ["org", org.id, "enrollment-directory"]);
  const status = (q.error as { response?: { status?: number } } | null)?.response?.status;
  const visible = status !== 401 && status !== 403;
  return <>
    <Card title={t("Course & membership enrollments")} description={t("Enroll customers, record payments received, and manage their visit allowance.")}>
      {permits(org,["MANAGE_BILLING"]) ? <EnrollmentCreate /> : null}
      {q.isPending ? <LoadingState /> : q.error ? <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()} /> : null}
      {visible && q.data?.items.length ? <View style={{borderWidth:1,borderColor:colors.border,borderRadius:12,overflow:"hidden",marginTop:4}}>
        {q.data.items.map((e,index)=><EnrollmentDirectoryRow key={e.id} enrollment={e} first={index===0} disabled={!!q.error} onRetry={()=>void q.refetch()} />)}
      </View> : !q.error && q.data ? <EmptyState title={t("No enrollments found.")} /> : null}
    </Card>
    <Pagination page={q.displayPage} total={q.data?.total} pageSize={30} alwaysShow hasMore={!!q.data && q.displayPage *q.data.page_size<q.data.total} busy={q.isFetching} onChange={q.changePage} onRefresh={()=>void q.refetch()} />
  </>;
}
function EnrollmentCreate() {
  const t = useT(), now = useNow(), action = useWorkspaceAction(["MANAGE_BILLING"]);
  const [selectedBranch, setBranch] = useState<EntityChoice | null>(null),
    [selectedService, setService] = useState<string | null>(null),
    [customer, setCustomer] = useState<ChoiceItem | null>(null),
    [series, setSeries] = useState<ChoiceItem | null>(null),
    [date, setDate] = useState(() => format(new Date(Date.now() + 86400000), "yyyy-MM-dd")),
    [time, setTime] = useState(() => format(new Date(), "HH:mm")),
    [override, setOverride] = useState(false), [notice, setNotice] = useState("");
  const base = `/orgs/${action.org.id}`;
  const branches = useQuery({queryKey:["org",action.org.id,"enrollment-default-branch"],queryFn:async ({signal}) =>
    (await api.get<Paginated<BranchSummary>>(`${base}/branches`,{params:{is_active:true,page:1,page_size:1},signal})).data.items});
  const programs = useQuery({queryKey:["org",action.org.id,"enrollment-programs"],queryFn:async ({signal}) => {
    const rows = await allCalendarPages<ServiceListItem>(async page => (await api.get<Paginated<ServiceListItem>>(`${base}/services`,{params:{booking_type:"CLASS",active:"active",page,page_size:100},signal})).data);
    return rows.filter(s=>s.class_billing_mode && s.class_billing_mode!=="PER_SESSION");
  }});
  const readBlocked = branches.isPending || programs.isPending || !!branches.error || !!programs.error;
  const locked = action.busy || action.uncertain || readBlocked;
  const firstBranch = branches.data?.[0];
  const branch = selectedBranch ?? (firstBranch ? {id:firstBranch.id,label:firstBranch.name} : null);
  const service = programs.data?.find(s=>s.id === selectedService) ?? (selectedService === null ? programs.data?.[0] : undefined);
  const course = service?.class_billing_mode === "COURSE";
  const deadline = new Date(`${date}T${time}`);
  const valid = !!branch && !!service && !!customer && (!course || (!!series && Number.isFinite(deadline.getTime()) && deadline.getTime()>now));
  useUnsavedChanges(customer || series || override ? JSON.stringify([customer?.id,branch?.id,service?.id,series?.id,date,time,override]) : null, action.busy);
  return <View style={{gap:16}}>
    {branches.error || programs.error ? <ErrorState message={errorText(branches.error || programs.error,t("Unable to load. Try again."))} onRetry={()=>{void branches.refetch();void programs.refetch();}} /> : null}
    <ResponsiveFields columns={3}>
      <ApiChoice label={t("Branch")} url={`${base}/branches`} params={{is_active:true}} value={branch} disabled={locked} onChange={v=>{setBranch(v);setSeries(null);setNotice("");}} />
      <OptionPicker label={t("Program")} value={service?.id ?? ""} options={(programs.data ?? []).map(s=>({value:s.id,label:`${s.name} · ${t(s.class_billing_mode!)}`}))} disabled={locked || programs.isPending} onChange={id=>{setService(id);setSeries(null);setNotice("");}} />
      {course ? <View style={{gap:8}}>
        <Label>{t("Payment deadline")} ({Intl.DateTimeFormat().resolvedOptions().timeZone})</Label>
        <ResponsiveFields phoneColumns={2}><DateField label={t("Date")} value={date} disabled={locked} onChange={v=>{setDate(v);setNotice("");}} /><TimeField label={t("Time")} value={time} disabled={locked} onChange={v=>{setTime(v);setNotice("");}} /></ResponsiveFields>
        <Muted style={{fontSize:12,lineHeight:16}}>{t("Unpaid reservations are released at this deadline. Partial payments remain available for refund review.")}</Muted>
      </View> : null}
      {course && branch && service ? <Choice label={t("Course series")} placeholder={t("Choose series")} searchable={false} emptyMessage="Schedule the complete course first" value={series} disabled={locked} onChange={v=>{setSeries(v);setNotice("");}}
        queryKey={["org",action.org.id,"series",branch.id,service.id]} load={async (_,page)=>{
          const {data} = await api.get<ClassSessionList>(`${base}/class-sessions`,{params:{branch_id:branch.id,service_id:service.id,status:"SCHEDULED",page,page_size:100}});
          return {items:[...new Map(data.items.filter(s=>s.series).map(s=>[s.series!.id,{id:s.series!.id,label:s.series!.name}])).values()],has_more:page*data.page_size<data.total};
        }} /> : null}
      <CustomerChoice value={customer} disabled={locked} onChange={v=>{setCustomer(v);setNotice("");}} />
    </ResponsiveFields>
    {course ? <CheckField label={t("Allow enrollment even if course sessions are full. My action will be recorded.")} value={override} disabled={locked} onChange={v=>{setOverride(v);setNotice("");}} /> : null}
    {notice ? <Label accessibilityLiveRegion="polite">{notice}</Label> : null}
    <ActionFeedback action={action} />
    <Button label={t("Enroll customer")} leading={<UsersRound size={16} color="#fff" />} loading={action.busy} disabled={locked || !valid} style={{alignSelf:"flex-end"}} onPress={()=>{
      if (!valid || locked) return;
      void action.run(()=>api.post(`${base}/class-enrollments`,{branch_id:branch!.id,service_id:service!.id,customer_id:customer!.id,series_id:course?series!.id:undefined,payment_due_at:course?deadline.toISOString():undefined,allow_capacity_override:course&&override})).then(result=>{
        if (result) {setCustomer(null);setSeries(null);setOverride(false);setNotice(t("Customer enrolled"));}
      });
    }} />
  </View>;
}

function ClassCapacity({ session: s, disabled = false }: { session: ClassSessionDetail; disabled?: boolean }) {
  const t = useT(),{colors}=useTheme(),
    action = useWorkspaceAction(["UPDATE_BOOKING"]);
  const [baseline, setBaseline] = useState([String(s.capacity), String(s.minimum_attendees), String(s.booking_cutoff_minutes)]);
  const [capacity, setCapacity] = useState(String(s.capacity)),
    [minimum, setMinimum] = useState(String(s.minimum_attendees)),
    [cutoff, setCutoff] = useState(String(s.booking_cutoff_minutes)),
    [saved, setSaved] = useState(false);
  const dirty = capacity !== baseline[0] || minimum !== baseline[1] || cutoff !== baseline[2];
  const changed = baseline[0] !== String(s.capacity) || baseline[1] !== String(s.minimum_attendees) || baseline[2] !== String(s.booking_cutoff_minutes);
  const editable = action.allowed && s.status === "SCHEDULED",
    locked = disabled || !editable || action.busy || action.uncertain || saved || (dirty && changed);
  if ((!dirty || saved) && changed) {
      const next = [String(s.capacity), String(s.minimum_attendees), String(s.booking_cutoff_minutes)];
      setBaseline(next); setCapacity(next[0]); setMinimum(next[1]); setCutoff(next[2]); setSaved(false);
  }
  useUnsavedChanges(
    dirty ? JSON.stringify([capacity, minimum, cutoff]) : null,
    action.busy,
  );
  const valid =
    /^\d+$/.test(capacity) &&
    Number(capacity) >= Math.max(2, s.booked_spots + s.held_spots) &&
    Number(capacity) <= 10000 &&
    /^\d+$/.test(minimum) &&
    Number(minimum) >= 1 &&
    Number(minimum) <= Number(capacity) &&
    /^\d+$/.test(cutoff) &&
    Number(cutoff) <= 525600;
  return (
    <Card style={{padding:16,gap:12,backgroundColor:colors["surface-muted"]}}>
      {dirty && changed ? <ErrorState message={t("This record changed. Refresh and review before continuing.")} onRetry={() => requestLeave(() => {
        const next = [String(s.capacity), String(s.minimum_attendees), String(s.booking_cutoff_minutes)];
        setBaseline(next); setCapacity(next[0]); setMinimum(next[1]); setCutoff(next[2]); setSaved(false);
      })} /> : null}
      <ResponsiveFields columns={3}>
        <Field
          label={t("Capacity")}
          value={capacity}
          onChangeText={(v) => {
            setCapacity(v);

          }}
          keyboardType="number-pad"
          editable={!locked}
        />
        <Field
          label={t("Minimum attendance")}
          value={minimum}
          onChangeText={(v) => {
            setMinimum(v);

          }}
          keyboardType="number-pad"
          editable={!locked}
        />
        <Field
          label={t("Close bookings before class starts (minutes)")}
          helperText={t("0 = accept bookings until the class starts. 30 = close bookings 30 minutes before it starts.")}
          value={cutoff}
          onChangeText={(v) => {
            setCutoff(v);

          }}
          keyboardType="number-pad"
          editable={!locked}
        />
      </ResponsiveFields>
      <ActionFeedback action={action} />
      {editable ? (
        <Button
          style={{alignSelf:"flex-end"}}
          label={t("Save session rules")}
          loading={action.busy}
          disabled={locked || !dirty || !valid}
          onPress={async () => {
            if (locked || !valid) return;
            const result = await action.run(() =>
              api.patch(`/orgs/${action.org.id}/class-sessions/${s.id}`, {
                capacity: Number(capacity),
                minimum_attendees: Number(minimum),
                booking_cutoff_minutes: Number(cutoff),
              }),
            );
            if (result) setSaved(true);
          }}
        />
      ) : null}
    </Card>
  );
}
