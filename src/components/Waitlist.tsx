import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { Plus, UsersRound, ChevronDown, ChevronRight } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { View, Pressable } from "react-native";
import { CollapsibleContent } from "./CollapsibleContent";
import { ResponsiveFields } from "./ResponsiveFields";
import { LoadingState } from "./LoadingState";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { validCalendarDate } from "../lib/bookingCalendar";
import { ActionFeedback } from "./ActionFeedback";
import { OrganizationGate } from "./OrganizationGate";
import { PageHeader, ErrorState, EmptyState } from "./PageElements";
import { Screen, Card, Label, Muted, Button } from "./ui";
import {
  WorkflowPicker,
  OptionPicker,
  CheckField,
  type WorkflowChoice,
} from "./WorkflowControls";
import { Choice, type ChoiceItem } from "./Choice";
import { DateField } from "./DateField";
import { Pagination } from "./ListControls";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
type Entry = {
  id: string;
  status: string;
  starts_after: string;
  starts_before: string;
  class_session_id: string | null;
  booking_id: string | null;
  customer: { first_name: string; last_name: string | null };
  service: { name: string };
  branch: { name: string; timezone: string };
};
const today = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
type WaitlistReviewFilters = { branch: WorkflowChoice | null; status: string; page: number };
export function Waitlist({ creating = false }: { creating?: boolean }) {
  const org = useOrganization((s) => s.organization);
  const [reviewVersion, setReviewVersion] = useState(0);
  const userId=useSession(s=>s.user?.id);
  const scope=JSON.stringify([org?.id,userId,creating,org?.role?.name==="ORG_OWNER",org?.branch_scope?[...org.branch_scope].sort():null,[...(org?.effective_permissions??[])].sort()]);
  const [reviewFilters,setReviewFilters]=useState<{scope:string;value:WaitlistReviewFilters}|null>(null);
  return (
    <OrganizationGate
      permissions={
        creating ? ["VIEW_BOOKINGS", "CREATE_BOOKING"] : ["VIEW_BOOKINGS"]
      }
    >
      <Content key={`${scope}:${reviewVersion}`} creating={creating} initialFilters={reviewFilters?.scope===scope?reviewFilters.value:undefined} onReview={value=>{setReviewFilters({scope,value});setReviewVersion(v=>v+1)}} />
    </OrganizationGate>
  );
}
function Content({ creating, onReview, initialFilters }: { creating: boolean; onReview?: (filters:WaitlistReviewFilters) => void; initialFilters?:WaitlistReviewFilters }) {
  const {colors} = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [branch, setBranch] = useState<WorkflowChoice | null>(initialFilters?.branch??null),
    [worker, setWorker] = useState<WorkflowChoice | null>(null),
    [service, setService] = useState<WorkflowChoice | null>(null),
    [customer, setCustomer] = useState<WorkflowChoice | null>(null),
    [session, setSession] = useState<ChoiceItem | null>(null),
    [from, setFrom] = useState(today()),
    [through, setThrough] = useState(today()),
    [status, setStatus] = useState(initialFilters?.status??"WAITING"),
    [page, setPage] = useState(initialFilters?.page??1),
    [autoOffer, setAutoOffer] = useState(false);
  const q = usePaginatedQuery({
    queryKey: ["org", org.id, "waitlist", page, status, branch?.id],
    enabled: !creating,
    queryFn: async ({ signal }) =>
      (
        await api.get<{ items: Entry[]; total: number }>(
          `/orgs/${org.id}/waitlist`,
          { params: { page, status, branch_id: branch?.id }, signal },
        )
      ).data,
  }, page, setPage, ["org", org.id, "waitlist", status, branch?.id]);
  // Reconcile only authoritative settled results; keep the page during loading/errors.
  if (!creating && q.isSuccess && !q.isFetching && q.data) {
    const lastPage = Math.max(1, Math.ceil(q.data.total / 25));
    if (page > lastPage) setPage(lastPage);
  }
  const reviewWaitlist = async () => {
    if (q.isFetching) return;
    const result = await q.refetch();
    if (result.isSuccess && !result.isError) onReview?.({branch,status,page:Math.min(page,Math.max(1,Math.ceil(result.data.total/25)))});
  };
  const action = useWorkspaceAction(["CREATE_BOOKING"]);
  const locked = action.busy || action.uncertain;
  const [initialDates] = useState(() => [from, through]);
  const [saved, setSaved] = useState(false);
  const dirty = creating && !saved && (!!branch || !!customer || !!service || !!worker || !!session || autoOffer || from !== initialDates[0] || through !== initialDates[1]);
  useUnsavedChanges(dirty ? JSON.stringify([branch?.id, customer?.id, service?.id, worker?.id, session?.id, from, through, autoOffer]) : null, action.busy);
  useEffect(() => { if (saved) router.replace("/waitlist"); }, [saved]);
  const validDates = (!session?.detail || (session.detail >= from && session.detail <= through)) && validCalendarDate(from) && validCalendarDate(through) &&
    through >= from && from >= today(branch?.timezone) &&
    (Date.parse(`${through}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000 < 90;
  const valid = !!branch && !!customer && !!service &&
    (service.kind !== "CLASS" || (!!session && !!session.detail &&
      session.detail >= from && session.detail <= through)) && validDates;
  const add = {
    isPending: action.busy,
    async mutate() {
      if (!valid || locked) return;
      const result = await action.run(async () => {
        await api.post(`/orgs/${org.id}/waitlist`, {
          branch_id: branch!.id, customer_id: customer!.id, service_id: service!.id,
          worker_id: worker?.id, class_session_id: session?.id,
          from_date: from, through_date: through, auto_offer: autoOffer,
        });
        return true;
      });
      if (result) setSaved(true);
    },
  };
  const remove = {
    isPending: action.busy,
    mutate: (id: string) => action.run(() => api.patch(`/orgs/${org.id}/waitlist/${id}`, { status: "CANCELLED" })),
  };
  const time = (v: string, zone: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: zone,
    }).format(new Date(v));
  const branchPicker = (
    <WorkflowPicker
      orgId={org.id}
      disabled={locked}
      kind="branch"
      label={t("Branch")}
      placeholder={t("Choose branch")}
      value={branch}
      onChange={(v) => {
        setBranch(v);
        setWorker(null);
        setService(null);
        setSession(null);
        setPage(1);
        setFrom(today(v.timezone));
        setThrough(today(v.timezone));
      }}
    />
  );
  return (
    <Screen>
      <PageHeader
        title={t(creating ? "Add to waitlist" : "Waitlist")}
        description={t(
          "Staff-managed requests in arrival order. Joining does not reserve a place or take payment.",
        )}
        actions={
          <>
            <Button
              variant="outline"
              label={t("Close day")}
              disabled={action.busy}
              onPress={() => requestLeave(() => router.push("/day-closures"))}
            />
            <Button
              variant="outline"
              label={t("Cancellation recovery")}
              disabled={action.busy}
              onPress={() => requestLeave(() => router.push("/booking-recovery"))}
            />
            {!creating && permits(org, ["CREATE_BOOKING"]) ? (
              <Button
                label={t("Add to waitlist")}
                leading={<Plus size={16} color="#fff"/>}
                onPress={() => router.push("/waitlist/new")}
              />
            ) : null}
          </>
        }
      />
      {creating ? (
        <Card>
          <Label style={{ fontWeight: "700" }}>{t("Request details")}</Label>
          <Muted>{t("Choose who is waiting and when they can attend.")}</Muted>
          <ResponsiveFields columns={2}>
            {branchPicker}
            <WorkflowPicker
              orgId={org.id}
              disabled={locked}
              kind="customer"
              label={t("Customer")}
              placeholder={t("Choose customer")}
              value={customer}
              onChange={setCustomer}
            />
          </ResponsiveFields>
          {branch ? (
            <ResponsiveFields columns={2}>
              <WorkflowPicker
                orgId={org.id}
                disabled={locked}
                kind="service"
                branchId={branch.id}
                label={t("Service")}
                placeholder={t("Choose service")}
                value={service}
                onChange={(v) => {
                  setService(v);
                  setSession(null);
                  setWorker(null);
                }}
              />
              <WorkflowPicker
                orgId={org.id}
                disabled={locked}
                kind="worker"
                branchId={branch.id}
                label={t("Preferred worker (optional)")}
                placeholder={t("Choose worker")}
                value={worker}
                onChange={setWorker}
              />
              {worker ? (
                <Button
                  variant="ghost"
                  label={t("Any worker")}
                  disabled={locked}
                  onPress={() => setWorker(null)}
                />
              ) : null}
            </ResponsiveFields>
          ) : null}
          {branch && service?.kind === "CLASS" ? (
            <Choice
              searchable={false}
              disabled={locked}
              label={t("Class session")}
              value={session}
              onChange={(v) => {
                setSession(v);
                setWorker(null);
                if (v.detail) {
                  setFrom(v.detail);
                  setThrough(v.detail);
                }
              }}
              queryKey={[
                "org",
                org.id,
                "waitlist-sessions",
                branch.id,
                service.id,
              ]}
              load={async (_, p) => {
                const { data } = await api.get<{
                  items: { id: string; starts_at: string }[];
                  total: number;
                }>(`/orgs/${org.id}/class-sessions`, {
                  params: {
                    branch_id: branch.id,
                    service_id: service.id,
                    status: "SCHEDULED",
                    from: new Date().toISOString(),
                    page: p,
                    page_size: 25,
                  },
                });
                return {
                  items: data.items.map((x) => ({
                    id: x.id,
                    label: time(x.starts_at, branch.timezone ?? "UTC"),
                    detail: new Intl.DateTimeFormat("en-CA", {
                      timeZone: branch.timezone ?? "UTC",
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    }).format(new Date(x.starts_at)),
                  })),
                  has_more: p * 25 < data.total,
                };
              }}
            />
          ) : null}
          <ResponsiveFields columns={2}>
            <DateField
              disabled={locked}
              label={t("From date")}
              minimumDate={new Date(`${today(branch?.timezone)}T00:00:00`)}
              value={from}
              onChange={(v) => {
                setFrom(v);
                if (v > through) setThrough(v);
              }}
            />
            <DateField
              disabled={locked}
              label={t("Through date")}
              minimumDate={new Date(`${from || today(branch?.timezone)}T00:00:00`)}
              value={through}
              onChange={setThrough}
            />
          </ResponsiveFields>
          <Muted>
            {t(
              "Dates use the selected branch timezone. For a class, include its scheduled date.",
            )}
          </Muted>
          <CheckField
            label={t(
              "The customer agrees to receive automatic offers. A linked account and verified email are required.",
            )}
            value={autoOffer}
            onChange={setAutoOffer}
            disabled={locked}
          />
          <Muted accessibilityRole={validDates ? undefined : "alert"} style={validDates ? undefined : { color: colors.danger }}>{t("Choose a future waitlist window of at most 90 days.")}</Muted>
          <ActionFeedback action={{ ...action, uncertain: false }} />
          {action.uncertain ? (
            <Card style={{ padding: 16, gap: 12, borderColor: colors.warning, backgroundColor: colors["warning-subtle"] }}>
              <Label accessibilityRole="alert">{t("We could not confirm whether the waitlist change was saved. Check the waitlist before repeating it.")}</Label>
              <Button
                variant="outline"
                label={t("View waitlist")}
                disabled={action.busy}
                onPress={() => requestLeave(() => router.replace("/waitlist"))}
              />
            </Card>
          ) : null}
          <Button
            label={t("Add to waitlist")}
            loading={add.isPending}
            disabled={!valid || locked || !action.allowed}
            onPress={() => add.mutate()}
          />
          <Button
            variant="outline"
            label={t("Back")}
            disabled={action.busy}
            onPress={() => requestLeave(() => router.canGoBack() ? router.back() : router.replace("/waitlist"))}
          />
        </Card>
      ) : (
        <>
          <Card style={{padding:20,gap:20}}>
            <ResponsiveFields columns={2}>
              <View style={{ gap: 8 }}>
                {branchPicker}
                {branch ? (
                  <Button
                    variant="ghost"
                    label={t("All branches")}
                    onPress={() => {
                      setBranch(null);
                      setPage(1);
                    }}
                  />
                ) : null}
              </View>
              <OptionPicker
                label={t("Status")}
                value={status}
                onChange={(v) => {
                  setStatus(v);
                  setPage(1);
                }}
                options={["WAITING", "BOOKED", "CANCELLED", "EXPIRED"].map(
                  (value) => ({
                    value,
                    label: t(value[0] + value.slice(1).toLowerCase()),
                  }),
                )}
              />
            </ResponsiveFields>
          </Card>
          <ActionFeedback action={{ ...action, refresh: reviewWaitlist }} recoveryMessage={t("We could not confirm whether the waitlist change was saved. Refresh and review the current requests before taking another action.")} />
          {q.isPending ? (
            <LoadingState />
          ) : q.error ? (
            <ErrorState
              message={errorText(q.error, t("Unable to load. Try again."))}
              onRetry={() => {
                void q.refetch();
              }}
            />
          ) : !q.data.items.length ? (
            <Card style={{padding:20}}><EmptyState paddingVertical={48}
              icon={<UsersRound size={28} color={colors.brand}/>}
              title={t("No waitlist requests")}
              description={t("Requests matching your filters will appear here in arrival order.")}
            >{permits(org,["CREATE_BOOKING"]) ? <Button label={t("Add to waitlist")} leading={<Plus size={16} color="#fff"/>} onPress={()=>router.push("/waitlist/new")} /> : null}</EmptyState></Card>
          ) : (
            <Card style={{padding:20}}>
            {q.data.items.map((e) => (
              <Card key={e.id} style={{padding:16,gap:16}}>
                <Label style={{ fontWeight: "700" }}>
                  {e.customer.first_name} {e.customer.last_name} ·{" "}
                  {e.service.name}
                </Label>
                <Muted>
                  {e.branch.name} · {time(e.starts_after, e.branch.timezone)}
                  {e.class_session_id
                    ? ""
                    : ` — ${time(new Date(new Date(e.starts_before).getTime() - 1).toISOString(), e.branch.timezone)}`}
                </Muted>
                {e.status === "WAITING" && permits(org, ["CREATE_BOOKING"]) ? (
                  <>
                    <Button
                      variant="outline"
                      label={t("Remove from waitlist")}
                      style={{alignSelf:"flex-start"}}
                      loading={remove.isPending}
                      disabled={locked}
                      onPress={() => remove.mutate(e.id)}
                    />
                    <MatchBooking entryId={e.id} action={action} />
                  </>
                ) : null}
                {e.booking_id ? (
                  <Button
                    variant="ghost"
                    label={t("View booking")}
                    onPress={() =>
                      router.push({
                        pathname: "/booking/[id]",
                        params: { id: e.booking_id! },
                      })
                    }
                  />
                ) : null}
              </Card>
            ))}
            </Card>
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
        </>
      )}
    </Screen>
  );
}
function MatchBooking({ entryId, action }: {
  entryId: string;
  action: ReturnType<typeof useWorkspaceAction>;
}) {
  const {colors} = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    [open, setOpen] = useState(false),
    [selected, setSelected] = useState<ChoiceItem | null>(null);
  const locked = action.busy || action.uncertain;
  const save = {
    isPending: action.busy,
    mutate: () => selected ? action.run(() => api.patch(`/orgs/${org.id}/waitlist/${entryId}`, {
      status: "BOOKED", booking_id: selected.id,
    })) : undefined,
  };
  return (
    <>
      <View style={{borderTopWidth:1,borderColor:colors.border,paddingTop:12,gap:12}}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:open}}
        onPress={() => setOpen(!open)} style={{flexDirection:"row",alignItems:"center",gap:6,minHeight:44}}>
        {open ? <ChevronDown size={14} color={colors.brand}/> : <ChevronRight size={14} color={colors.brand}/>}
        <Label style={{color:colors.brand,flexShrink:1}}>{t("Link an existing matching booking")}</Label>
      </Pressable>
      <CollapsibleContent open={open} lazy>
        <View style={{gap:12}}>
          <Muted>
            {t(
              "Already booked? Link the matching booking to close this request.",
            )}
          </Muted>
          <Choice
            searchable={false}
            disabled={locked}
            label={t("Link an existing matching booking")}
            value={selected}
            onChange={setSelected}
            queryKey={["org", org.id, "waitlist-matches", entryId]}
            load={async (_, page) => {
              const { data } = await api.get<{
                items: {
                  id: string;
                  starts_at: string;
                  branch_timezone_snapshot: string;
                }[];
                total: number;
              }>(`/orgs/${org.id}/waitlist/${entryId}/bookings`, {
                params: { page },
              });
              return {
                items: data.items.map((b) => ({
                  id: b.id,
                  label: new Intl.DateTimeFormat(locale, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: b.branch_timezone_snapshot,
                  }).format(new Date(b.starts_at)),
                })),
                has_more: page * 25 < data.total,
              };
            }}
          />
          <Button
            label={t("Mark booked")}
            disabled={!selected || locked || !action.allowed}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
        </View>
      </CollapsibleContent>
      </View>
    </>
  );
}
