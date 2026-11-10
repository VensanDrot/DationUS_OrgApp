import { isAxiosError } from "axios";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { View } from "react-native";
import { parseISO } from "date-fns";
import { localDate } from "../lib/bookingCalendar";
import { CalendarDays } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { SheetPresence } from "../components/SheetPresence";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { LoadingState } from "../components/LoadingState";
import { useEffect, useState, useRef } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { PageHeader, ErrorState, EmptyState } from "../components/PageElements";
import { OrganizationGate } from "../components/OrganizationGate";
import {
  WorkflowPicker,
  OptionPicker,
  CheckField,
  type WorkflowChoice,
} from "../components/WorkflowControls";
import { DateField } from "../components/DateField";
import { Pagination } from "../components/ListControls";
import { Sheet } from "../components/Sheet";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
type Affected = {
  id: string;
  customer_name_snapshot: string;
  service_name_snapshot: string;
  worker_name_snapshot: string;
  starts_at: string;
  branch_timezone_snapshot: string;
  class_session_id: string | null;
};
type Slot = {
  starts_at: string;
  ends_at: string;
  worker: { id: string; name: string };
};
export default function Page() {
  const org = useOrganization((s) => s.organization),
    { closure } = useLocalSearchParams<{ closure?: string }>();
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <Content key={`${org?.id}:${closure}`} closure={closure} />
    </OrganizationGate>
  );
}
function Content({ closure }: { closure?: string }) {
  const {colors}=useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [branch, setBranch] = useState<WorkflowChoice | null>(null),
    [worker, setWorker] = useState<WorkflowChoice | null>(null),
    [date, setDate] = useState(
      new Intl.DateTimeFormat("en-CA").format(new Date()),
    ),
    [page, setPage] = useState(1),
    [selected, setSelected] = useState<Affected | null>(null),
    [message, setMessage] = useState("");
  const initialized = useRef(false);
  const context = useQuery({
    queryKey: ["org", org.id, "recovery-closure", closure],
    enabled: !!closure,
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: {
            branch_id: string;
            branch_name: string;
            timezone: string;
            worker_id: string | null;
            worker_name?: string;
            local_date: string;
          }[];
        }>(`/orgs/${org.id}/day-closures`, {
          params: { closure_id: closure },
          signal,
        })
      ).data.items[0] ?? null,
  });
  // Populate the editable form once from the asynchronous closure context.
  useEffect(() => {
    const row = context.data;
    if (row && !initialized.current) {
      initialized.current = true;
      setBranch({
        id: row.branch_id,
        label: row.branch_name,
        timezone: row.timezone,
      });
      setWorker(
        row.worker_id
          ? { id: row.worker_id, label: row.worker_name ?? t("Worker") }
          : null,
      );
      setDate(row.local_date);
    }
  }, [context.data, t]);
  const q = usePaginatedQuery({
    queryKey: [
      "org",
      org.id,
      "booking-recovery",
      branch?.id,
      worker?.id,
      date,
      page,
    ],
    enabled: !!branch && !!worker,
    queryFn: async ({ signal }) =>
      (
        await api.get<{ items: Affected[]; total: number }>(
          `/orgs/${org.id}/booking-recovery`,
          {
            params: {
              branch_id: branch!.id,
              worker_id: worker!.id,
              date,
              page,
            },
            signal,
          },
        )
      ).data,
  }, page, setPage, ["org", org.id, "booking-recovery", branch?.id, worker?.id, date]);
  const errors = [q.error, context.error];
  const denied = errors.some(error => isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0));
  const loadError = errors.find(error => isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) ?? q.error ?? context.error;
  const retry = () => { void q.refetch(); if (closure) void context.refetch(); };
  return (
    <Screen>
      <PageHeader
        title={t("Cancellation recovery")}
        description={t(
          "Find affected bookings and replacement workers. Existing booking terms are preserved.",
        )}
        actions={
          <>
            <Button
              variant="outline"
              label={t("Close day")}
              onPress={() => router.push("/day-closures")}
            />
            <Button
              variant="outline"
              label={t("Waitlist")}
              onPress={() => router.push("/waitlist")}
            />
          </>
        }
      />
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      {closure ? (
        <Card>
          <Button
            variant="outline"
            label={t("Back to closure")}
            onPress={() =>
              router.push({ pathname: "/day-closures", params: { closure } })
            }
          />
          {context.isPending ? (
            <LoadingState />
          ) : context.error ? (
            <ErrorState
              message={errorText(
                context.error,
                t("Unable to load. Try again."),
              )}
              onRetry={() => {
                void context.refetch();
              }}
            />
          ) : (
            <Muted>
              {t(
                context.data
                  ? "Review affected visits below. For a whole-branch closure, choose one worker at a time."
                  : "Closure not found",
              )}
            </Muted>
          )}
        </Card>
      ) : null}
      {!denied ? <Card style={{padding:20,gap:20}}>
        <ResponsiveFields columns={3}>
          <WorkflowPicker
            orgId={org.id}
            recovery
            kind="branch"
            label={t("Branch")}
            placeholder={t("Choose branch")}
            value={branch}
            onChange={(v) => {
              setBranch(v);
              setWorker(null);
              setPage(1);
              setDate(
                new Intl.DateTimeFormat("en-CA", {
                  timeZone: v.timezone,
                }).format(new Date()),
              );
            }}
          />
          {branch ? (
            <WorkflowPicker
              orgId={org.id}
              recovery
              kind="worker"
              branchId={branch.id}
              label={t("Unavailable worker")}
              value={worker}
              onChange={(v) => {
                setWorker(v);
                setPage(1);
              }}
            />
          ) : <OptionPicker label={t("Unavailable worker")} value="" options={[{value:"",label:t("Choose branch")}]} disabled onChange={()=>{}} />}
          <DateField
            label={t("Affected date")}
            value={date}
            onChange={(v) => {
              setDate(v);
              setPage(1);
            }}
          />
        </ResponsiveFields>
      </Card> : null}
      {loadError ? (
        <ErrorState message={errorText(loadError, t("Unable to load. Try again."))} onRetry={retry} />
      ) : !branch || !worker ? (
        <Card style={{padding:28,gap:16,alignItems:"center"}}><CalendarDays size={28} color={colors.brand}/><Label style={{fontWeight:"600",textAlign:"center"}}>{t("Find bookings that need a new worker")}</Label><Muted style={{textAlign:"center"}}>{t("Choose a branch, unavailable worker, and date to begin.")}</Muted></Card>
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : q.isPending ? (
        <LoadingState />
      ) : !q.data.items.length ? (
        <EmptyState title={t("No affected bookings")} />
      ) : (
        q.data.items.map((b) => (
          <Card key={b.id}>
            <Label style={{ fontWeight: "700" }}>
              {b.customer_name_snapshot} · {b.service_name_snapshot}
            </Label>
            <Muted>
              {new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: b.branch_timezone_snapshot,
              }).format(new Date(b.starts_at))}
            </Muted>
            {b.class_session_id ? (
              <Button
                variant="outline"
                label={t("Manage whole class")}
                onPress={() =>
                  router.push({
                    pathname: "/class/[id]",
                    params: { id: b.class_session_id! },
                  })
                }
              />
            ) : permits(org, ["UPDATE_BOOKING"]) ? (
              <Button
                variant="outline"
                label={t("Find replacement")}
                onPress={() => setSelected(b)}
              />
            ) : null}
            <Button
              variant="ghost"
              label={t("View booking")}
              onPress={() =>
                router.push({ pathname: "/booking/[id]", params: { id: b.id } })
              }
            />
          </Card>
        ))
      )}
      <Pagination
        total={q.data?.total ?? 0}
        pageSize={25}
        page={q.displayPage}
        hasMore={q.displayPage * 25 < (q.data?.total ?? 0)}
        busy={q.isFetching}
        onChange={q.changePage}
        onRefresh={() => {
          void q.refetch();
        }}
      />
      <SheetPresence>{selected && !denied ? (
        <Replacement
          loadError={loadError}
          onRetry={retry}
          booking={selected}
          date={date}
          onClose={() => setSelected(null)}
          onDone={setMessage}
        />
      ) : null}</SheetPresence>
    </Screen>
  );
}
function Replacement({
  booking,
  date,
  onClose,
  onDone,
  loadError,
  onRetry,
}: {
  loadError?: unknown;
  onRetry?: () => void;
  booking: Affected;
  date: string;
  onClose: () => void;
  onDone: (v: string) => void;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient();
  const { colors } = useTheme();
  const [day, setDay] = useState(date),
    [worker, setWorker] = useState(""),
    [start, setStart] = useState(""),
    [confirmed, setConfirmed] = useState(false);
  const q = useQuery({
    queryKey: ["org", org.id, "recovery-options", booking.id, day],
    queryFn: async ({ signal }) =>
      (
        await api.get<{ slots: Slot[]; has_more?: boolean }>(
          `/orgs/${org.id}/bookings/${booking.id}/recovery-options`,
          { params: { date: day }, signal },
        )
      ).data,
    refetchInterval: 30000,
    staleTime: 0,
  });
  const workers = Array.from(
      new Map(
        (q.data?.slots ?? []).map((s) => [s.worker.id, s.worker]),
      ).values(),
    ),
    slots = (q.data?.slots ?? []).filter((s) => s.worker.id === worker),
    slot = q.isError ? undefined : slots.find((s) => s.starts_at === start);
  const change = useMutation({
    mutationFn: async (mode: "offer" | "move") => {
      if (
        !!loadError ||
        !slot ||
        q.isFetching ||
        !permits(org, ["UPDATE_BOOKING"]) ||
        (mode === "move" && !confirmed)
      )
        throw new Error("Select an available time and confirm the action.");
      return mode === "offer"
        ? api.post(`/orgs/${org.id}/bookings/${booking.id}/recovery-offer`, {
            worker_id: slot.worker.id,
            starts_at: slot.starts_at,
          })
        : api.patch(`/orgs/${org.id}/bookings/${booking.id}/reschedule`, {
            worker_id: slot.worker.id,
            starts_at: slot.starts_at,
            reason:
              "Staff-assisted cancellation recovery; customer agreement confirmed by staff",
          });
    },
    onSuccess: async (_, mode) => {
      await cache.invalidateQueries({ queryKey: ["org", org.id] });
      onDone(
        t(
          mode === "offer"
            ? "Replacement offer queued. The customer can respond until the offer expires."
            : "Booking rescheduled",
        ),
      );
      onClose();
    },
    onError: () => {
      setConfirmed(false);
      void q.refetch();
    },
  });
  const time = (v: string) =>
    new Intl.DateTimeFormat(locale, {
      timeStyle: "short",
      timeZone: booking.branch_timezone_snapshot,
    }).format(new Date(v));
  const appointment = (v: string) => new Intl.DateTimeFormat(locale, {
    dateStyle: "medium", timeStyle: "short", timeZone: booking.branch_timezone_snapshot,
  }).format(new Date(v));
  return (
    <Sheet
      title={t("Find replacement")}
      onClose={onClose}
      busy={change.isPending}
    >
      {loadError ? <ErrorState message={errorText(loadError, t("Unable to load. Try again."))} onRetry={() => onRetry?.()} /> : null}
      <Muted>{booking.customer_name_snapshot} · {booking.service_name_snapshot}</Muted>
      <View style={{ backgroundColor: colors["surface-soft"], borderRadius: 12, padding: 12, gap: 4 }}>
        <Muted>{t("Current appointment")}</Muted>
        <Label style={{ fontWeight: "600" }}>{appointment(booking.starts_at)}</Label>
        <Muted>{booking.worker_name_snapshot}</Muted>
      </View>
      <DateField
        label={t("Replacement date")}
        minimumDate={parseISO(localDate(new Date(), booking.branch_timezone_snapshot))}
        disabled={change.isPending || !!loadError}
        value={day}
        onChange={(v) => {
          setDay(v);
          setWorker("");
          setStart("");
          setConfirmed(false);
        }}
      />
      {q.isPending ? (
        <LoadingState />
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : !workers.length ? (
        <Muted>{t("No replacement slots on this date")}</Muted>
      ) : (
        <>
          <OptionPicker
            label={t("Replacement worker")}
            placeholder={t("Choose worker")}
            disabled={change.isPending || !!loadError}
            value={worker}
            onChange={(v) => {
              setWorker(v);
              setStart("");
              setConfirmed(false);
            }}
            options={workers.map((w) => ({ value: w.id, label: w.name }))}
          />
          {worker ? (
            <OptionPicker
              label={t("Proposed time")}
              placeholder={t("Choose an available time")}
              disabled={change.isPending || !!loadError}
              initialValue={
                slots.reduce<Slot | null>(
                  (best, s) =>
                    !best ||
                    Math.abs(
                      clockMinutes(
                        s.starts_at,
                        booking.branch_timezone_snapshot,
                      ) -
                        clockMinutes(
                          booking.starts_at,
                          booking.branch_timezone_snapshot,
                        ),
                    ) <
                      Math.abs(
                        clockMinutes(
                          best.starts_at,
                          booking.branch_timezone_snapshot,
                        ) -
                          clockMinutes(
                            booking.starts_at,
                            booking.branch_timezone_snapshot,
                          ),
                      )
                      ? s
                      : best,
                  null,
                )?.starts_at
              }
              value={slot ? start : ""}
              onChange={(v) => {
                setStart(v);
                setConfirmed(false);
              }}
              options={slots.map((s) => ({
                value: s.starts_at,
                label:
                  time(s.starts_at) +
                  (new Date(s.starts_at).getTime() ===
                  new Date(booking.starts_at).getTime()
                    ? ` · ${t("Original time")}`
                    : ""),
              }))}
            />
          ) : null}
          <Muted>{booking.branch_timezone_snapshot}</Muted>
        </>
      )}
      {q.data?.has_more ? (
        <Muted>{t("Showing the first 100 options")}</Muted>
      ) : null}
      {change.error ? (
        <Label accessibilityRole="alert">
          {errorText(change.error, t("Unable to save. Try again."))}
        </Label>
      ) : null}
      {slot ? (
        <View style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, gap: 16 }}>
          <Label style={{ fontWeight: "600" }}>{slot.worker.name} · {appointment(slot.starts_at)}</Label>
          <Muted>
            {t(
              "Suggestions are not reservations. Confirm with the customer before rescheduling.",
            )}
          </Muted>
          <Button
            label={t("Send replacement offer")}
            disabled={q.isFetching || !!loadError}
            loading={change.isPending}
            onPress={() => change.mutate("offer")}
          />
          <CheckField
            label={t("Customer agreement confirmed")}
            value={confirmed}
            onChange={setConfirmed}
            disabled={change.isPending || !!loadError}
          />
          <Button
            variant="outline"
            label={t("Reschedule booking")}
            disabled={!confirmed || q.isFetching || !!loadError}
            loading={change.isPending}
            onPress={() => change.mutate("move")}
          />
        </View>
      ) : null}
    </Sheet>
  );
}

function clockMinutes(value: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  return (
    Number(parts.find((p) => p.type === "hour")?.value) * 60 +
    Number(parts.find((p) => p.type === "minute")?.value)
  );
}
