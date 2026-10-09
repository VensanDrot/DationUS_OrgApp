import { SheetPresence } from "./SheetPresence";
import { useEffect, useState } from "react";
import { Linking, View, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { Card, Label, Muted, Button } from "./ui";
import { SearchBar, Pagination } from "./ListControls";
import { ApiChoice, type EntityChoice } from "./ApiChoice";
import { Choice, type ChoiceItem } from "./Choice";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { FormSheet } from "./FormSheet";
import { Sheet } from "./Sheet";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import { WorkerSchedules } from "./Schedules";
import { ServiceAssignments } from "./ServiceAssignments";
import { UserAvatar } from "./UserAvatar";
import { StatusBadge } from "./StatusBadge";
import { LoadingState } from "./LoadingState";
import { ChevronDown, ChevronUp, Plus } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import type { Worker } from "../types/team.types";
import type { ServiceDetail } from "../types/service.types";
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
}: {
  branch: Branch;
  section?: "workers" | "services";
}) {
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
    [status, setStatus] = useState("");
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
    q = useQuery({
      queryKey: [
        "org",
        org.id,
        "branch-directory",
        b.id,
        tab,
        page,
        query,
        status,
      ],
      enabled: allowed,
      queryFn: async ({ signal }) =>
        (
          await api.get<Paginated<BranchWorker & { name: string }>>(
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
              },
            },
          )
        ).data,
    });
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
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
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
      {tab === "workers" && permits(org, ["UPDATE_WORKER"]) ? (
        <Button
          label={t("Add worker")}
          leading={<Plus size={16} color="#fff" />}
          style={{ alignSelf: "flex-start" }}
          onPress={() => setAdd(true)}
        />
      ) : null}
      {q.isPending && allowed ? <LoadingState /> : null}
      {q.data?.items.length === 0 ? (
        <Muted>
          {t(
            tab === "workers"
              ? "No workers assigned to this branch."
              : "No services found.",
          )}
        </Muted>
      ) : null}
      {q.data?.items.map((r) => {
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ expanded: open }}
              onPress={() =>
                requestLeave(() => setExpanded(open ? null : r.id))
              }
              style={{
                padding: 12,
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
              ) : null}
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
                {r.profession ? (
                  <Muted numberOfLines={1} style={{ fontSize: 12 }}>
                    {r.profession}
                  </Muted>
                ) : null}
                {r.schedule_blocks?.length ? (
                  <Muted numberOfLines={1} style={{ fontSize: 11 }}>
                    {r.schedule_blocks
                      .map(
                        (v) =>
                          `${t(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][v.day_of_week])} ${v.start}–${v.end}`,
                      )
                      .join(" · ")}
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
            {open ? (
              <View
                style={{
                  padding: 12,
                  gap: 16,
                  borderTopWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <BranchRecordPanel branch={b} kind={tab} id={r.id} />
                {tab === "workers" && permits(org, ["UPDATE_WORKER"]) ? (
                  <Button
                    variant="ghost"
                    label={t("Remove from branch")}
                    onPress={() => setRemove(r)}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
      {allowed ? (
        <Pagination
          page={page}
          hasMore={!!q.data?.has_more}
          onChange={setPage}
          onRefresh={() => void q.refetch()}
          busy={q.isFetching}
        />
      ) : null}

      <SheetPresence>
        {add ? (
          <AssignWorker branchId={b.id} onClose={() => setAdd(false)} />
        ) : null}
      </SheetPresence>
      <SheetPresence>
        {remove ? (
          <FormSheet
            title="Remove from branch"
            description={`${remove.user.first_name} ${remove.user.last_name} · ${b.name}`}
            fields={[]}
            permissions={["UPDATE_WORKER"]}
            onClose={() => setRemove(null)}
            write={() =>
              api.delete(
                `/orgs/${org.id}/branches/${b.id}/workers/${remove.id}`,
              )
            }
          />
        ) : null}
      </SheetPresence>
    </Card>
  );
}
function AssignWorker({
  branchId,
  onClose,
}: {
  branchId: string;
  onClose: () => void;
}) {
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_WORKER"]),
    [worker, setWorker] = useState<EntityChoice | null>(null),
    [primary, setPrimary] = useState(false),
    [confirm, setConfirm] = useState(false),
    locked = action.busy || action.uncertain;
  return (
    <Sheet title={t("Assign worker")} busy={action.busy} onClose={onClose}>
      <ApiChoice
        label={t("Worker")}
        url={`/orgs/${action.org.id}/workers`}
        params={{ status: "active" }}
        value={worker}
        onChange={(v) => {
          setWorker(v);
          setConfirm(false);
        }}
        disabled={locked}
      />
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
      <ActionFeedback action={action} />
      <Button
        label={t("Assign worker")}
        loading={action.busy}
        disabled={locked || !worker || !confirm}
        onPress={() =>
          void action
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

function BranchRecordPanel({
  branch,
  kind,
  id,
}: {
  branch: Branch;
  kind: "workers" | "services";
  id: string;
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
  const action = useWorkspaceAction(["UPDATE_SERVICE"]);
  if (q.isPending) return <LoadingState />;
  if (q.error || !q.data)
    return (
      <ErrorState
        message={errorText(q.error, t("Unable to load. Try again."))}
        onRetry={() => void q.refetch()}
      />
    );
  if (kind === "workers")
    return <WorkerSchedules worker={q.data as Worker} branchId={branch.id} />;
  const service = q.data as ServiceDetail;
  const assignment = service.branch_services.find(
    (b) => b.branch_id === branch.id,
  );
  return (
    <>
      {!assignment ? (
        <>
          <Muted>{t("This service is not offered at this branch.")}</Muted>
          {permits(org, ["UPDATE_SERVICE"]) ? (
            <Button
              label={t("Assign service")}
              loading={action.busy}
              disabled={action.uncertain}
              onPress={() =>
                void action
                  .run(() =>
                    action.api.post(`/orgs/${org.id}/services/${id}/branches`, {
                      branch_id: branch.id,
                      confirmation: true,
                      is_active: true,
                    }),
                  )
                  .then((r) => {
                    if (r) void q.refetch();
                  })
              }
            />
          ) : null}
          <ActionFeedback action={action} />
        </>
      ) : (
        <>
          <ServiceAssignments
            service={service}
            branchId={branch.id}
            reload={() => q.refetch()}
          />
        </>
      )}
    </>
  );
}
