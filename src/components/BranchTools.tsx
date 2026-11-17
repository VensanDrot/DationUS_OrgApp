import { router } from "expo-router";
import { isAxiosError } from "axios";
import { LocalValidationError } from "../lib/validationError";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { usePreferences } from "../lib/preferences";
import { summarizeBranchSchedule } from "../lib/branchPresentation";
import { CollapsibleContent } from "./CollapsibleContent";
import { SheetPresence } from "./SheetPresence";
import { useEffect, useState } from "react";
import { Image, Linking, View, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { Card, Label, Muted, Button } from "./ui";
import { SearchBar, Pagination } from "./ListControls";
import { BranchWorkerPicker } from "./BranchWorkerPicker";
import { Choice, type ChoiceItem } from "./Choice";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { FormSheet } from "./FormSheet";
import { Sheet } from "./Sheet";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import { WorkerSchedules } from "./Schedules";
import { renderBranchLifecycle, type BranchLifecycleTarget } from "./ServiceBranches";
import { ServiceAssignments } from "./ServiceAssignments";
import { UserAvatar } from "./UserAvatar";
import { StatusBadge } from "./StatusBadge";
import { LoadingState } from "./LoadingState";
import { ChevronDown, ChevronUp, Check, Plus, Scissors, Clock, DollarSign } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import type { WorkerSummary, Worker } from "../types/team.types";
import type { ServiceDetail, ServiceListItem } from "../types/service.types";
import { ErrorState } from "./PageElements";
import type { Branch } from "../types/branch.types";
import type { Paginated } from "../types/pagination.types";
type BranchWorker = {
  id: string;
  is_primary: boolean;
  avatar_url?: string | null;
  profession?: string | null;
  invite_status?: string;
  schedule_blocks?: { day_of_week: number; start: string; end: string }[];
  user: { first_name: string; last_name: string };
};
export function BranchTools({
  branch: b,
  section,
  loadError,
  retry,
}: {
  branch: Branch;
  section?: "workers" | "services";
  loadError?: string;
  retry?: () => void;
}) {
  const locale = usePreferences(state => state.locale);
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [selectedTab, setTab] = useState<"workers" | "services">("workers"),
    [page, setPage] = useState(1),
    [add, setAdd] = useState(false),
    [remove, setRemove] = useState<BranchWorker | null>(null),
    [error, setError] = useState("");
  const tab = section ?? selectedTab;
  const { colors } = useTheme();
  const [search, setSearch] = useState(""),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [serviceStatus, setServiceStatus] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  const allowed = permits(org, [
      tab === "workers" ? "VIEW_WORKERS" : "VIEW_SERVICES",
    ]),
    q = usePaginatedQuery({
      queryKey: [
        "org",
        org.id,
        "branch-directory",
        b.id,
        tab,
        page,
        query,
        tab === "services" ? serviceStatus : status,
      ],
      enabled: allowed,
      queryFn: async ({ signal }) =>
        (
          await api.get<Paginated<BranchWorker & ServiceListItem>>(
            tab === "workers"
              ? `/orgs/${org.id}/branches/${b.id}/workers`
              : `/orgs/${org.id}/services`,
            {
              signal,
              params: {
                page,
                pageSize: 20,
                search: query,
                ...(tab === "workers" && status ? { status } : {}),
                ...(tab === "services" ? { branch_context: b.id, ...(serviceStatus ? { branch_status: serviceStatus } : {}) } : {}),
              },
            },
          )
        ).data,
    }, page, setPage, ["org", org.id, "branch-directory", b.id, tab, query, tab === "services" ? serviceStatus : status]);
  const readError = loadError || (q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined);
  const recover = () => { retry?.(); void q.refetch(); };
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  if (!allowed)
    return (
      <Card title={t("Access denied")}>
        <Muted>{t("Your role does not have access to this page.")}</Muted>
      </Card>
    );
  return (
    <Card
      title={t(
        section === "workers"
          ? "Workers at this branch"
          : section === "services"
            ? "Services offered at {{name}}"
            : "At this branch",
        { name: b.name },
      )}
      description={
        section
          ? t(
              section === "workers"
                ? "Assign existing workers to this branch and set their weekly hours here."
                : "Open a service to control whether it is offered here, its branch-specific settings, and who can perform it.",
            )
          : undefined
      }
    >
      {!section && b.address ? (
        <Button
          variant="outline"
          label={t("Open map")}
          onPress={() => {
            void Linking.openURL(
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([b.address, b.city, b.state, b.zip_code].filter(Boolean).join(", "))}`,
            ).catch((e) => setError(errorText(e, t("Unable to open link."))));
          }}
        />
      ) : null}
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      {!section && permits(org, ["VIEW_WORKERS"]) ? (
        <Button
          variant={tab === "workers" ? "primary" : "outline"}
          label={t("Workers")}
          onPress={() => {
            setTab("workers");
            setPage(1);
          }}
        />
      ) : null}
      {!section && permits(org, ["VIEW_SERVICES"]) ? (
        <Button
          variant={tab === "services" ? "primary" : "outline"}
          label={t("Services and prices")}
          onPress={() => {
            setTab("services");
            setPage(1);
          }}
        />
      ) : null}
      {readError && !loadError ? (
        <ErrorState
          message={readError}
          onRetry={recover}
        />
      ) : null}
      <SearchBar
        value={search}
        onChange={setSearch}
        onSearch={() => {
          setQuery(search.trim());
          setPage(1);
        }}
        autoSearch
        label={t(
          tab === "workers"
            ? "Search by name or profession…"
            : "Search services",
        )}
      />
      {tab === "workers" ? (
        <OptionPicker
          label={t("Status")}
          hideLabel
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={[
            ["", "Any status"],
            ["active", "Active"],
            ["inactive", "Inactive"],
            ["pending", "Pending"],
            ["declined", "Declined"],
          ].map(([value, label]) => ({ value, label: t(label) }))}
        />
      ) : null}
      {tab === "services" ? <OptionPicker label={t("Status")} value={serviceStatus} onChange={value => requestLeave(() => { setServiceStatus(value); setPage(1); setExpanded(null); })}
        options={[{value:"",label:t("All")},{value:"active",label:t("Active")},{value:"inactive",label:t("Inactive")},{value:"not_added",label:t("Not added")}]} /> : null}
      {tab === "workers" && permits(org, ["UPDATE_WORKER"]) ? (
        <Button
          label={t("Assign worker")}
          leading={<Plus size={16} color="#fff" />}
          style={{ alignSelf: "flex-start" }}
          disabled={!!readError}
          onPress={() => !readError && setAdd(true)}
        />
      ) : null}
      {q.isPending && allowed ? <LoadingState /> : null}
      {q.data?.items.length === 0 ? (
        <View style={{gap:8}}><Muted>
          {t(
            tab === "workers"
              ? "No workers assigned to this branch."
              : "No services found.",
          )}
        </Muted>
        {tab === "services" ? <Muted>{t("Create services from Services, then configure their branch assignments.")}</Muted> : null}
        {tab === "services" && permits(org,["VIEW_SERVICES"]) ? <Button label={t("Open Services")} variant="outline" onPress={()=>router.push("/services")} /> : null}
        </View>
      ) : null}
      {!accessDenied && q.data?.items.map((r) => {
        const name =
          tab === "workers"
            ? `${r.user.first_name} ${r.user.last_name}`
            : r.name;
        const open = expanded === r.id;
        const Icon = open ? ChevronUp : ChevronDown;
        return (
          <View
            key={r.id}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", paddingRight: 12 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={tab === "services" && r.branch_status ? `${name}, ${t(r.branch_status === "active" ? "Active" : r.branch_status === "inactive" ? "Inactive" : "Not added")}` : name}
              accessibilityState={{ expanded: open }}
              onPress={() =>
                requestLeave(() => setExpanded(open ? null : r.id))
              }
              style={{
                padding: 12,
                flex: 1,
                minWidth: 180,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              {tab === "workers" ? (
                <UserAvatar
                  user={{ ...r.user, avatar_url: r.avatar_url ?? null }}
                  size={40}
                  square
                />
              ) : (
                <View style={{ width: 40, height: 40, borderRadius: 12, overflow: "hidden", backgroundColor: colors["surface-muted"], alignItems: "center", justifyContent: "center" }}>
                  {r.image_url ? <Image source={{uri:r.image_url}} style={{width:40,height:40}} /> : <Scissors size={16} color={colors["text-subtle"]} />}
                </View>
              )}
              <View style={{ flex: 1, gap: 4 }}>
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Label
                    numberOfLines={1}
                    style={{ fontFamily: fonts.semibold, flexShrink: 1 }}
                  >
                    {name}
                  </Label>
                  {tab === "services" && r.branch_status ? <Label style={{ fontSize: 11, lineHeight: 16, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, color: r.branch_status === "active" ? colors.success : colors["text-muted"], backgroundColor: r.branch_status === "active" ? colors["success-subtle"] : colors["surface-muted"] }}>{t(r.branch_status === "active" ? "Active" : r.branch_status === "inactive" ? "Inactive" : "Not added")}</Label> : null}
                  {tab === "services" && r.category ? <Label style={{fontSize:10,lineHeight:14,color:colors.brand,backgroundColor:colors["surface-muted"],paddingHorizontal:6,paddingVertical:2,borderRadius:12}}>{r.category.name}</Label> : null}
                  {r.is_primary ? (
                    <Label
                      style={{
                        fontSize: 10,
                        lineHeight: 14,
                        textTransform: "uppercase",
                        color: colors.warning,
                        backgroundColor: colors["warning-subtle"],
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 4,
                      }}
                    >
                      {t("Primary")}
                    </Label>
                  ) : null}
                </View>
                {tab === "services" ? <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:8}}>
                  <Clock size={12} color={colors["text-muted"]} /><Muted style={{fontSize:12}}>{r.duration_minutes >= 60 ? `${Math.floor(r.duration_minutes / 60)}h${r.duration_minutes % 60 ? ` ${r.duration_minutes % 60}m` : ""}` : `${r.duration_minutes}m`}</Muted>
                  <DollarSign size={12} color={colors["text-muted"]} /><Muted style={{fontSize:12}}>{new Intl.NumberFormat(locale,{style:"currency",currency:r.currency,minimumFractionDigits:r.price_cents % 100 === 0 ? 0 : 2,maximumFractionDigits:2}).format(r.price_cents/100)}</Muted>
                </View> : null}
                {r.profession ? (
                  <Muted numberOfLines={1} style={{ fontSize: 12 }}>
                    {r.profession}
                  </Muted>
                ) : null}
                {r.schedule_blocks?.length ? (
                  <Muted numberOfLines={1} style={{ fontSize: 11 }}>
                    {summarizeBranchSchedule(r.schedule_blocks, t)}
                  </Muted>
                ) : tab === "workers" ? (
                  <Muted
                    style={{
                      fontSize: 11,
                      lineHeight: 16,
                      color: colors["text-subtle"],
                    }}
                  >
                    {t("No schedule yet")}
                  </Muted>
                ) : null}
              </View>
              {r.invite_status && r.invite_status !== "ACCEPTED" ? (
                <StatusBadge status={r.invite_status} />
              ) : null}
              <Icon size={18} color={colors["text-muted"]} />
            </Pressable>
            {tab === "services" && open ? <BranchServiceAvailability serviceId={r.id} branch={b} loadError={readError} retry={recover} /> : null}
            </View>
            <CollapsibleContent open={open} lazy>
              <View
                style={{
                  padding: 12,
                  gap: 16,
                  borderTopWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <BranchRecordPanel branch={b} kind={tab} id={r.id} loadError={readError} retry={recover} />
                {tab === "workers" && permits(org, ["UPDATE_WORKER"]) ? (
                  <Button
                    variant="ghost"
                    label={t("Remove from branch")}
                    disabled={!!readError}
                    onPress={() => !readError && setRemove(r)}
                  />
                ) : null}
              </View>
            </CollapsibleContent>
          </View>
        );
      })}
      {allowed ? (
        <Pagination
          page={q.displayPage}
          total={q.data?.total}
          pageSize={20}
          hasMore={!!q.data?.has_more}
          onChange={q.changePage}
          onRefresh={() => void q.refetch()}
          busy={q.isFetching}
        />
      ) : null}

      <SheetPresence>
        {add && !accessDenied ? (
          <AssignWorker loadError={readError} retry={recover} branchId={b.id} onClose={() => setAdd(false)} />
        ) : null}
      </SheetPresence>
      <SheetPresence>
        {remove && !accessDenied ? (
          <FormSheet
            disabled={!!readError}
            summary={readError ? <ErrorState message={readError} onRetry={recover} /> : undefined}
            title="Remove from branch"
            description={`${remove.user.first_name} ${remove.user.last_name} · ${b.name}`}
            fields={[]}
            permissions={["UPDATE_WORKER"]}
            onClose={() => setRemove(null)}
            write={() => {
              if (readError) throw new LocalValidationError(readError);
              return api.delete(`/orgs/${org.id}/branches/${b.id}/workers/${remove.id}`);
            }}
          />
        ) : null}
      </SheetPresence>
    </Card>
  );
}
function AssignWorker({
  branchId,
  loadError,
  retry,
  onClose,
}: {
  branchId: string;
  loadError?: string;
  retry?: () => void;
  onClose: () => void;
}) {
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_WORKER"]),
    [worker, setWorker] = useState<WorkerSummary | null>(null),
    [primary, setPrimary] = useState(false),
    [confirm, setConfirm] = useState(false),
    locked = !!loadError || action.busy || action.uncertain;
  return (
    <Sheet title={t("Add worker to branch")} busy={action.busy} onClose={onClose}>
      {dismiss => <>
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      <Muted>{t("Pick from your organization's team.")}</Muted>
      <BranchWorkerPicker
        branchId={branchId}
        value={worker}
        onChange={(v) => { setWorker(v); setConfirm(false); }}
        disabled={locked}
        onManageTeam={() => { if (!locked) dismiss(() => router.push("/team")); }}
      />
      {worker ? <>
      <CheckField
        label={t("Primary branch")}
        value={primary}
        onChange={(v) => {
          setPrimary(v);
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
      </> : null}
      <ActionFeedback action={action} />
      <View style={{flexDirection:"row",justifyContent:"flex-end",gap:8}}>
      <Button label={t("Cancel")} variant="secondary" disabled={action.busy || action.uncertain} onPress={() => { if(!action.busy && !action.uncertain)dismiss(); }} />
      <Button
        label={t("Add")}
        loading={action.busy}
        disabled={locked || !worker || !confirm}
        onPress={() =>
          !locked && void action
            .run(() =>
              api.post(`/orgs/${action.org.id}/branches/${branchId}/workers`, {
                worker_id: worker!.id,
                is_primary: primary,
              }),
            )
            .then((r) => {
              if (r) onClose();
            })
        }
      />
      </View>
      </>}
    </Sheet>
  );
}
export type Place = {
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
};
export function AddressSearch({
  disabled,
  onSelect,
}: {
  disabled: boolean;
  onSelect: (p: Place) => void;
}) {
  const t = useT(),
    userId = useSession((s) => s.user?.id),
    orgId = useOrganization((s) => s.organization?.id),
    [value, setValue] = useState<ChoiceItem | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [session, setSession] = useState(() => randomUUID());
  return (
    <>
      <Choice
        label={t("Search address")}
        value={value}
        disabled={disabled || busy}
        minSearchLength={3}
        queryKey={["address-autocomplete", userId, orgId, session]}
        load={async (input) => {
          const { data } = await api.get<{
            predictions: { place_id: string; description: string }[];
          }>("/geo/autocomplete", {
            params: { input, session: session },
          });
          return {
            items: data.predictions.map((r) => ({
              id: r.place_id,
              label: r.description,
            })),
            has_more: false,
          };
        }}
        onChange={(v) => {
          setBusy(true);
          setError("");
          const querySession = session;
          void api
            .get<Place>("/geo/place", {
              params: { place_id: v.id, session: querySession },
            })
            .then(({ data }) => {
              if (
                userId === useSession.getState().user?.id &&
                orgId === useOrganization.getState().organization?.id
              ) {
                onSelect(data);
                setValue(v);
              }
            })
            .catch((e) =>
              setError(
                errorText(
                  e,
                  t(
                    "Address search is unavailable. Enter the address manually.",
                  ),
                ),
              ),
            )
            .finally(() => {
              setBusy(false);
              setSession(randomUUID());
            });
        }}
      />
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      <Muted>{t("You can also enter the address manually.")}</Muted>
    </>
  );
}

function BranchServiceAvailability({ serviceId, branch, loadError, retry }: { serviceId: string; branch: Branch; loadError?: string; retry?: () => void }) {
  const t = useT(), { colors } = useTheme();
  const [target, setTarget] = useState<BranchLifecycleTarget | null>(null);
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  // Share the detail request/cache with the expanded panel. Never infer
  // availability from the organization-level service list.
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "branch-record", "services", serviceId],
    queryFn: async ({ signal }) => (await api.get<ServiceDetail>(`/orgs/${org.id}/services/${serviceId}`, { signal })).data,
  });
  const assignment = q.data?.branch_services.find((b) => b.branch_id === branch.id);
  if (!q.data || q.isError || !permits(org, ["UPDATE_SERVICE"]) || (org.branch_scope !== null && !org.branch_scope.includes(branch.id))) return null;
  const active = !!assignment?.is_active;
  return <>
    <Button disabled={!!loadError} label={t(active ? "Active" : "Activate")} variant="ghost" size="sm"
      textColor={active ? colors.success : colors["text-muted"]}
      leading={active ? <Check size={14} color={colors.success} /> : <Plus size={14} color={colors["text-muted"]} />}
      style={{ borderRadius: 8, minWidth: 112, backgroundColor: active ? colors["success-subtle"] : "transparent", borderWidth: active ? 0 : 1, borderStyle: "dashed", borderColor: colors.border }}
      onPress={() => setTarget({ branch, action: active ? "deactivate" : assignment ? "activate" : "assign", attachment: assignment ? { id: assignment.id, is_active: assignment.is_active } : null })} />
    <SheetPresence>{target ? renderBranchLifecycle({ loadError, retry, service: q.data, target, org, userId: user.id, t, colors, onClose: () => setTarget(null) }) : null}</SheetPresence>
  </>;
}

function BranchRecordPanel({
  branch,
  kind,
  id,
  loadError: parentError,
  retry,
}: {
  branch: Branch;
  kind: "workers" | "services";
  id: string;
  loadError?: string;
  retry?: () => void;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!;
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "branch-record", kind, id],
    queryFn: async ({ signal }) =>
      (
        await api.get<Worker | ServiceDetail>(`/orgs/${org.id}/${kind}/${id}`, {
          signal,
        })
      ).data,
  });
  if (q.isPending) return <LoadingState />;
  if (!q.data || (isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0)))
    return (
      <ErrorState
        message={errorText(q.error, t("Unable to load. Try again."))}
        onRetry={() => void q.refetch()}
      />
    );
  const readError = parentError || (q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined);
  const recover = () => { retry?.(); void q.refetch(); };
  const loadError = readError && !parentError ? <ErrorState message={readError} onRetry={recover} /> : null;
  if (kind === "workers")
    return <>{loadError}<WorkerSchedules disabled={!!readError} loadError={readError} retry={recover} worker={q.data as Worker} branchId={branch.id} /></>;
  const service = q.data as ServiceDetail;
  const assignment = service.branch_services.find(
    (b) => b.branch_id === branch.id,
  );
  return (
    <>
      {loadError}
      {!assignment?.is_active ? (
        <>
          <Muted>{t("Offer this service at {{branch}} before configuring branch settings or assigning workers.", { branch: branch.name })}</Muted>

        </>
      ) : (
        <>
          <ServiceAssignments
            readOnly={!!readError}
            loadError={readError}
            retry={recover}
            service={service}
            branchId={branch.id}
            availabilityInHeader
            reload={() => q.refetch({ throwOnError: true })}
          />
        </>
      )}
    </>
  );
}
