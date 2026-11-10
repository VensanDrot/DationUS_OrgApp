import { isAxiosError } from "axios";
import { CalendarX, Clock, Repeat } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { usePreferences } from "../lib/preferences";
import { SheetPresence } from "./SheetPresence";
import { View } from "react-native";
import { OpeningHoursEditor } from "./OpeningHoursEditor";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { LocalValidationError } from "../lib/validationError";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useT } from "../lib/i18n";
import { Card, Label, Muted, Button } from "./ui";
import { Sheet } from "./Sheet";
import { FormSheet } from "./FormSheet";
import { DateField } from "./DateField";
import { CheckField } from "./WorkflowControls";
import { ActionFeedback } from "./ActionFeedback";
import { LoadingState } from "./LoadingState";
import { ErrorState, EmptyState, Tabs } from "./PageElements";
import type { Worker } from "../types/team.types";
import type {
  WorkerSchedule,
  ScheduleBlock,
  ScheduleException,
} from "../types/schedule.types";
const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
type Exception = Omit<ScheduleException, "type"> & {
  type: "OFF" | "CLOSED" | "CUSTOM_HOURS";
};
export function WorkerSchedules({
  worker,
  disabled = false,
  loadError,
  retry,
  branchId: fixedBranch,
}: {
  worker: Worker;
  loadError?: string;
  retry?: () => void;
  disabled?: boolean;
  branchId?: string;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    branches = worker.branches.filter(
      (b) =>
        b.is_active &&
        (org.branch_scope === null || org.branch_scope.includes(b.branch_id)),
    ),
    [selectedBranch, setBranch] = useState(fixedBranch ?? branches[0]?.branch_id ?? "");
  const branch = branches.some(b=>b.branch_id === (fixedBranch ?? selectedBranch)) ? (fixedBranch ?? selectedBranch) : fixedBranch ? "" : branches[0]?.branch_id ?? "";
  const [dateRequest, setDateRequest] = useState<{
    date: string;
    key: number;
  }>();
  const q = useQuery({
    queryKey: ["org", org.id, "worker-schedule", worker.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<WorkerSchedule>(
          `/orgs/${org.id}/workers/${worker.id}/schedule`,
          { signal },
        )
      ).data,
  });
  const branchQuery = useQuery({
    queryKey: ["org", org.id, "branch-schedule-reference", branch],
    enabled: !!branch && permits(org, ["VIEW_BRANCHES"]),
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          timezone: string;
          opening_hours: Record<
            string,
            { start: string; end: string }[]
          > | null;
        }>(`/orgs/${org.id}/branches/${branch}`, { signal })
      ).data,
  });
  const blocks = q.data?.blocks.filter((b) => b.branch_id === branch) ?? [],
    canEdit = permits(org, ["MANAGE_SCHEDULES"]),
    unavailable = disabled || !!q.error || (permits(org, ["VIEW_BRANCHES"]) && (branchQuery.isError || !branchQuery.data));
  const readError = loadError || (q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined)
    || (branchQuery.isError && permits(org, ["VIEW_BRANCHES"]) ? errorText(branchQuery.error, t("Unable to load. Try again.")) : undefined);
  const recover = () => {
    retry?.();
    void q.refetch();
    if (branch && permits(org, ["VIEW_BRANCHES"])) void branchQuery.refetch();
  };
  const denied = [q.error, ...(permits(org, ["VIEW_BRANCHES"]) ? [branchQuery.error] : [])]
    .some(error => error && isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0));
  if (denied) return <Card title={t("Weekly schedule")}><ErrorState message={readError ?? t("Unable to load. Try again.")} onRetry={recover} /></Card>;
  if (!branch) return <Card title={t("Weekly schedule")}><EmptyState title={t("No branches assigned")} description={t("Assign this worker to at least one branch before setting a schedule.")}/></Card>;
  return (
    <>
      <Card title={t("Weekly schedule")} description={t("Recurring hours per branch. Split shifts are supported — just add more than one range for a day.")}>
        {!fixedBranch && branches.length > 1 ? <Tabs value={branch} onChange={next=>requestLeave(()=>{setBranch(next);setDateRequest(undefined);})} items={branches.map(b=>({value:b.branch_id,label:b.branch_name}))}/> : null}
        {q.error && !loadError ? <ErrorState message={errorText(q.error, t("Unable to load. Try again."))} onRetry={() => void q.refetch()} /> : null}
        {branchQuery.isError && !loadError && permits(org, ["VIEW_BRANCHES"]) ? <ErrorState message={errorText(branchQuery.error, t("Unable to load. Try again."))} onRetry={() => void branchQuery.refetch()} /> : null}
        {q.isPending ? <LoadingState /> : !q.data ? null : canEdit && branch ? (
          <WeekEditor
            key={branch}
            inline
            disabled={unavailable}
            workerId={worker.id}
            branchId={branch}
            blocks={blocks}
            exceptions={q.data.exceptions.filter(e=>!e.branch_id||e.branch_id===branch)}
            opening={branchQuery.data?.opening_hours ?? null}
            timezone={branchQuery.data?.timezone}
            onDatePress={(date) => setDateRequest({ date, key: Date.now() })}
            onClose={() => void q.refetch()}
          />
        ) : (
          [1, 2, 3, 4, 5, 6, 0].map((n) => (
            <Label key={n}>
              {t(days[n])} ·{" "}
              {blocks
                .filter((b) => b.day_of_week === n)
                .map((b) => `${b.start}–${b.end}`)
                .join(", ") || t("Day off")}
            </Label>
          ))
        )}
      </Card>
      {q.data && branch ? (
        <ScheduleExceptions
          key={branch}
          workerId={worker.id}
          branchId={branch}
          dateRequest={dateRequest}
          disabled={unavailable}
          loadError={readError}
          retry={recover}
          entries={q.data.exceptions.filter(
            (e) => !e.branch_id || e.branch_id === branch,
          )}
          reload={() => q.refetch()}
        />
      ) : null}
    </>
  );
}
function WeekEditor({
  workerId,
  branchId,
  inline = false,
  disabled = false,
  onDatePress,
  blocks,
  exceptions = [],
  opening,
  timezone,
  onClose,
}: {
  workerId: string;
  branchId: string;
  inline?: boolean;
  disabled?: boolean;
  onDatePress?: (date: string) => void;
  blocks: ScheduleBlock[];
  exceptions?: ScheduleException[];
  opening: Record<string, { start: string; end: string }[]> | null;
  timezone?: string;
  onClose: () => void;
}) {
  const t = useT(),
    action = useWorkspaceAction(["MANAGE_SCHEDULES"]),
    [week, setWeek] = useState<
      Record<string, { start: string; end: string }[]>
    >(() =>
      Object.fromEntries(
        days.map((_, n) => [
          String(n),
          blocks
            .filter((b) => b.day_of_week === n)
            .map((b) => ({ start: b.start, end: b.end })),
        ]),
      ),
    ),
    [from, setFrom] = useState(blocks[0]?.effective_from?.slice(0, 10) ?? ""),
    [to, setTo] = useState(blocks[0]?.effective_to?.slice(0, 10) ?? ""),
    [confirmed, setConfirmed] = useState(false);
  const locked = disabled || action.busy || action.uncertain;
  const valid =
    Object.entries(week).every(([day, ranges]) => {
      const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
      return sorted.every(
        (r, i) =>
          r.start < r.end &&
          (!i || sorted[i - 1].end <= r.start) &&
          (!opening ||
            (opening[day] ?? []).some(
              (o) => o.start <= r.start && o.end >= r.end,
            )),
      );
    }) &&
    (!from || !to || from <= to);
  const [initial, setInitial] = useState(week);
  const [expectedBlocks, setExpectedBlocks] = useState(blocks);
  const fingerprint = JSON.stringify({ week, from, to });
  const [original, setOriginal] = useState(fingerprint);
  const draftId = useUnsavedChanges(
    fingerprint !== original ? fingerprint : null,
    action.busy,
  );
  const close = () => requestLeave(onClose, [draftId]);
  const Container = inline ? InlineSchedule : Sheet;
  return (
    <Container title={t("Weekly schedule")} busy={action.busy} onClose={close}>
      <Muted>{timezone}</Muted>
      <OpeningHoursEditor
        value={week}
        calendarExceptions={exceptions}
        initial={initial}
        timezone={timezone ?? "UTC"}
        disabled={locked}
        onChange={(next) => {
          setWeek(next);
          setConfirmed(false);
        }}
        onDatePress={locked ? undefined : onDatePress}
      />
      <DateField
        label={t("Effective from (optional)")}
        value={from}
        onChange={(v) => {
          setFrom(v);
          setConfirmed(false);
        }}
        disabled={locked}
      />
      <DateField
        label={t("Effective until (optional)")}
        value={to}
        onChange={(v) => {
          setTo(v);
          setConfirmed(false);
        }}
        disabled={locked}
      />
      {from || to ? (
        <Button
          variant="outline"
          label={t("Clear date limits")}
          disabled={locked}
          onPress={() => {
            setFrom("");
            setTo("");
            setConfirmed(false);
          }}
        />
      ) : null}
      {!valid ? (
        <Muted>
          {t(
            "Ranges must not overlap, must fit within branch hours, and end after they start.",
          )}
        </Muted>
      ) : null}
      <CheckField
        label={t("Replace this branch's weekly schedule with the hours above.")}
        value={confirmed}
        onChange={setConfirmed}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button
        label={t("Save changes")}
        loading={action.busy}
        disabled={!valid || !confirmed || locked}
        onPress={() =>
          !locked && void action
            .run(async () => {
              const latest = (
                await api.get<WorkerSchedule>(
                  `/orgs/${action.org.id}/workers/${workerId}/schedule`,
                )
              ).data;
              if (
                JSON.stringify(
                  latest.blocks.filter((b) => b.branch_id === branchId),
                ) !== JSON.stringify(expectedBlocks)
              )
                throw new LocalValidationError(
                  t(
                    "This schedule changed. Close and reopen it before saving.",
                  ),
                );
              const state = useOrganization.getState(),
                org = state.organization;
              if (
                useSession.getState().user?.id !== action.user.id ||
                state.mode !== "management" ||
                org?.id !== action.org.id ||
                !permits(org, ["MANAGE_SCHEDULES"]) ||
                (org.branch_scope !== null &&
                  !org.branch_scope.includes(branchId))
              )
                throw new LocalValidationError(t("Access denied"));
              await api.put(
                `/orgs/${action.org.id}/workers/${workerId}/branches/${branchId}/schedule`,
                {
                  week,
                  effective_from: from || null,
                  effective_to: to || null,
                },
              );
              return (
                await api.get<WorkerSchedule>(
                  `/orgs/${action.org.id}/workers/${workerId}/schedule`,
                )
              ).data;
            })
            .then((r) => {
              if (r) {
                setInitial(week);
                setOriginal(fingerprint);
                setExpectedBlocks(
                  r.blocks.filter((b) => b.branch_id === branchId),
                );
                setConfirmed(false);
                onClose();
              }
            })
        }
      />
    </Container>
  );
}
export function BranchExceptions({
  branchId,
  dateRequest,
}: {
  branchId: string;
  dateRequest?: { date: string; key: number };
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT();
  const q = useQuery({
    queryKey: ["org", org.id, "branch-exceptions", branchId],
    queryFn: async ({ signal }) =>
      (
        await api.get<Exception[]>(
          `/orgs/${org.id}/branches/${branchId}/exceptions`,
          { signal },
        )
      ).data,
  });
  return q.isPending ? (
    <LoadingState />
  ) : q.error ? (
    <ErrorState
      message={errorText(q.error, t("Unable to load. Try again."))}
      onRetry={() => void q.refetch()}
    />
  ) : (
    <ScheduleExceptions
      branchId={branchId}
      dateRequest={dateRequest}
      entries={q.data ?? []}
      reload={() => q.refetch()}
    />
  );
}
function ScheduleExceptions({
  workerId,
  branchId,
  dateRequest,
  entries,
  disabled = false,
  loadError,
  retry,
  reload,
}: {
  workerId?: string;
  dateRequest?: { date: string; key: number };
  branchId: string;
  entries: Exception[];
  loadError?: string;
  retry?: () => void;
  disabled?: boolean;
  reload: () => Promise<unknown>;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [open, setOpen] = useState<"add" | Exception | null>(
      dateRequest ? "add" : null,
    ),
    permission = workerId ? "MANAGE_SCHEDULES" : "UPDATE_BRANCH",
    url = `/orgs/${org.id}/${workerId ? `workers/${workerId}` : `branches/${branchId}`}/exceptions`,
    canEdit =
      !disabled && permits(org, [permission]) &&
      (org.branch_scope === null || org.branch_scope.includes(branchId));
  const {colors}=useTheme(),locale=usePreferences(s=>s.locale);
  const dateLabel=(value:string, yearly = false)=>new Date(value.slice(0,10)+"T12:00:00").toLocaleDateString(locale,{month:"short",day:"numeric",...(yearly ? {} : { year: "numeric" as const })});
  const [observedDate, setObservedDate] = useState(dateRequest);
  if (dateRequest !== observedDate) {
    setObservedDate(dateRequest);
    if (dateRequest && canEdit) setOpen("add");
  }
  return (
    <Card
      title={t(
        workerId ? "Time off & exceptions" : "Closures & special hours",
      )}
      description={
        !workerId
          ? t(
              "Holidays, unexpected closures, or short hours on specific dates. Yearly repeats let you set holidays once.",
            )
          : t("Vacations, sick days, holidays, or one-off custom hours. Yearly repeats let you set holidays once.")
      }
    >
      {canEdit && !open ? (
        <Button variant="secondary" label={t("Add exception")} onPress={() => setOpen("add")} />
      ) : null}
      <SheetPresence>
        {open ? (
          <FormSheet
            key={open === "add" ? "add" : open.id}
            inline={open === "add"}
            disabled={disabled}
            summary={loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : undefined}
            submitLabel={open === "add" ? "Add" : undefined}
            requireConfirmation={open !== "add"}
            fieldUpdates={open === "add" && dateRequest ? { key: dateRequest.key, values: { start_date: dateRequest.date, end_date: dateRequest.date } } : undefined}
            title={open === "add" ? "Add exception" : "Remove exception"}
            permissions={[permission]}
            fields={
              open === "add"
                ? [
                    {
                      key: "type",
                      row: "kind",
                      label: "Type",
                      type: "select",
                      initial: workerId ? "OFF" : "CLOSED",
                      options: [
                        {
                          value: workerId ? "OFF" : "CLOSED",
                          label: workerId ? "Day off / vacation" : "Closed (holiday, unexpected)",
                        },
                        { value: "CUSTOM_HOURS", label: workerId ? "Custom hours" : "Custom hours (short day)" },
                      ],
                    },
                    {
                      key: "recurrence",
                      row: "kind",
                      label: "Repeats",
                      type: "select",
                      initial: "NONE",
                      options: [
                        { value: "NONE", label: "Doesn't repeat" },
                        { value: "YEARLY", label: "Yearly on this date" },
                      ],
                    },
                    {
                      key: "start_date",
                      row: "dates",
                      label: "Start date",
                      placeholder: "Pick start",
                      type: "date",
                      initial:
                        dateRequest?.date ?? "",
                      required: true,
                    },
                    {
                      key: "end_date",
                      row: "dates",
                      label: "End date",
                      placeholder: "Pick end",
                      type: "date",
                      initial:
                        dateRequest?.date ?? "",
                      required: true,
                    },
                    {
                      key: "start_time",
                      row: "times",
                      visibleWhen: { key: "type", value: "CUSTOM_HOURS" },
                      label: "Start time",
                      type: "time",
                      initial: "09:00",
                    },
                    {
                      key: "end_time",
                      row: "times",
                      visibleWhen: { key: "type", value: "CUSTOM_HOURS" },
                      label: "End time",
                      type: "time",
                      initial: "17:00",
                    },
                    { key: "reason", label: "Reason (optional)", placeholder: workerId ? "Vacation, Sick, Family emergency…" : "Thanksgiving, Renovations, Half-day…", maxLength: 255 },
                    ...(workerId && org.branch_scope === null
                      ? [
                          {
                            key: "all",
                            label: "All branches",
                            type: "check" as const,
                            initial: false,
                          },
                        ]
                      : []),
                  ]
                : []
            }
            description={
              open === "add"
                ? undefined
                : `${open.start_date.slice(0, 10)} – ${open.end_date.slice(0, 10)}`
            }
            onClose={() => setOpen(null)}
            write={async (v) => {
              if (disabled) throw new LocalValidationError(t("Unable to load. Try again."));
              const current = useOrganization.getState().organization;
              if (!current || current.id !== org.id || !permits(current, [permission]) ||
                  (current.branch_scope !== null && (!current.branch_scope.includes(branchId) ||
                    (workerId && (v.all || (open !== "add" && !open.branch_id))))))
                throw new LocalValidationError(t("Your account changed. Reload the page before continuing."));
              if (open !== "add") {
                await api.delete(`${url}/${open.id}`);
              } else {
                if (
                  String(v.end_date) < String(v.start_date) ||
                  (v.type === "CUSTOM_HOURS" &&
                    String(v.end_time) <= String(v.start_time)) ||
                  (v.recurrence === "YEARLY" &&
                    String(v.start_date).slice(0, 4) !==
                      String(v.end_date).slice(0, 4))
                )
                  throw new LocalValidationError(
                    t("Check the dates and times."),
                  );
                await api.post(url, {
                  ...v,
                  all: undefined,
                  branch_id: workerId ? (v.all ? null : branchId) : undefined,
                  start_time:
                    v.type === "CUSTOM_HOURS" ? v.start_time : undefined,
                  end_time: v.type === "CUSTOM_HOURS" ? v.end_time : undefined,
                });
              }
              await reload();
            }}
          />
        ) : null}
      </SheetPresence>
      {entries.map((e) => {
        const Icon=e.type==="CUSTOM_HOURS"?Clock:CalendarX;
        return <View key={e.id} style={{flexDirection:"row",alignItems:"flex-start",gap:12,padding:12,borderWidth:1,borderRadius:12,borderColor:colors.border}}>
          <View style={{padding:8,borderRadius:12,backgroundColor:colors["surface-soft"]}}><Icon size={16} color={colors["text-muted"]}/></View>
          <View style={{flex:1,gap:4}}><Label style={{fontWeight:"600"}}>{t(e.type==="CUSTOM_HOURS"?"Custom hours":workerId?"Time off":"Closed")}</Label>
            <Muted style={{fontSize:12}}>{dateLabel(e.start_date, e.recurrence === "YEARLY")}{e.end_date.slice(0,10)!==e.start_date.slice(0,10)?` – ${dateLabel(e.end_date, e.recurrence === "YEARLY")}`:""}</Muted>
            {e.start&&e.end?<Muted>{e.start}–{e.end}</Muted>:null}
            {e.reason?<Muted>{e.reason}</Muted>:null}
            {e.recurrence==="YEARLY"?<View style={{flexDirection:"row",gap:4,alignItems:"center"}}><Repeat size={12} color={colors["text-subtle"]}/><Muted style={{fontSize:12}}>{t("Repeats yearly")}</Muted></View>:null}
            {workerId&&!e.branch_id?<Muted style={{fontSize:12}}>{t("All branches")}</Muted>:null}
            {canEdit&&(!workerId||!!e.branch_id||org.branch_scope===null)?<Button variant="ghost" size="sm" label={t("Remove")} disabled={!!open} onPress={()=>setOpen(e)}/>:null}
          </View>
        </View>;
      })}
      {!entries.length ? <Muted>{t("No upcoming exceptions")}</Muted> : null}
    </Card>
  );
}

function InlineSchedule({
  children,
}: {
  children: React.ReactNode;
  title: string;
  busy: boolean;
  onClose: () => void;
}) {
  return <View style={{ gap: 16 }}>{children}</View>;
}
