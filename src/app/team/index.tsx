import { Sheet } from "../../components/Sheet";
import { SheetPresence } from "../../components/SheetPresence";
import { teamShortcutAllowed } from "../../lib/team/shortcuts";
import { ResponsiveGrid } from "../../components/ResponsiveGrid";
import { ResponsiveFields } from "../../components/ResponsiveFields";
import { LoadingState } from "../../components/LoadingState";
import { useState, useEffect } from "react";
import { Image, Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Shield, Scissors, MoreHorizontal, Users, Plus, ShieldCheck, Pencil, Send, ToggleLeft, Trash2 } from "lucide-react-native";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Label, Button } from "../../components/ui";
import {
  PageHeader,
  Tabs,
  EmptyState,
  ErrorState,
} from "../../components/PageElements";
import { SearchBar, Pagination } from "../../components/ListControls";
import { OptionPicker } from "../../components/WorkflowControls";
import { useTheme, fonts } from "../../design/theme";
import { api, errorText, useSession } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import { mergeTeam, humanizeRole, type TeamPerson } from "../../lib/team/model";
import type { Paginated } from "../../types/pagination.types";
import type { MemberSummary, WorkerSummary } from "../../types/team.types";
import type { OrgRole } from "../../types/permissions.types";
export default function Team() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_WORKERS"]}>
      {org && <Content key={org.id} />}
    </OrganizationGate>
  );
}
function Content() {
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    params = useLocalSearchParams<{ view?: string }>();
  const [tab, setTab] = useState(
    ["all", "staff", "workers", "pending"].includes(params.view ?? "")
      ? params.view!
      : "all",
  );
  const [page, setPage] = useState(1),
    [draft, setDraft] = useState(""),
    [search, setSearch] = useState(""),
    [role, setRole] = useState(""),
    [status, setStatus] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(draft.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [draft]);
  const membersEnabled = tab !== "workers",
    workersEnabled = tab !== "staff",
    effectiveStatus = tab === "pending" ? "pending" : status;
  const members = useQuery({
    queryKey: ["org", org.id, "members", page, search, role, effectiveStatus],
    queryFn: async ({ signal }) =>
      (
        await api.get<Paginated<MemberSummary>>(`/orgs/${org.id}/members`, {
          params: {
            page,
            pageSize: 20,
            search: search || undefined,
            role_id: role || undefined,
            status: effectiveStatus || undefined,
          },
          signal,
        })
      ).data,
    enabled: membersEnabled,
  });
  const workers = useQuery({
    queryKey: ["org", org.id, "workers", page, search, effectiveStatus],
    queryFn: async ({ signal }) =>
      (
        await api.get<Paginated<WorkerSummary>>(`/orgs/${org.id}/workers`, {
          params: {
            page,
            pageSize: 20,
            search: search || undefined,
            status: effectiveStatus || undefined,
          },
          signal,
        })
      ).data,
    enabled: workersEnabled,
  });
  const roles = useQuery({
    queryKey: ["org", org.id, "active-roles"],
    queryFn: async () =>
      (await api.get<OrgRole[]>(`/orgs/${org.id}/roles`)).data,
  });
  const rows = mergeTeam(
    membersEnabled ? (members.data?.items ?? []) : [],
    workersEnabled ? (workers.data?.items ?? []) : [],
  );
  const error =
      (membersEnabled && members.error) || (workersEnabled && workers.error),
    busy =
      (membersEnabled && members.isPending) ||
      (workersEnabled && workers.isPending);
  const refresh = () => {
    if (membersEnabled) void members.refetch();
    if (workersEnabled) void workers.refetch();
  };
  return (
    <Screen>
      <PageHeader
        title={t("Team")}
        description={t(
          "Invite staff (admin access) and workers (booking-facing) — or both.",
        )}
        actions={
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {permits(org, ["VIEW_BILLING", "VIEW_BOOKINGS"]) && (
              <Button
                variant="outline"
                label={t("Worker earnings")}
                onPress={() => router.push("/worker-earnings")}
              />
            )}
            {permits(org, ["VIEW_ROLES"]) && (
              <Button
                secondary
                label={t("Roles & permissions")}
                leading={<ShieldCheck size={16} color={colors.text} />}
                onPress={() => router.push("/team/roles")}
              />
            )}
            {permits(org, ["INVITE_WORKER"]) && (
              <Button
                label={t("Invite person")}
                leading={<Plus size={16} color="#fff" />}
                onPress={() => router.push("/team/invite")}
              />
            )}
          </View>
        }
      />
      <View style={{gap: 8, paddingBottom: 8, borderBottomWidth: 1, borderColor: colors.border}}>
        <Tabs bordered={false}
          value={tab}
          onChange={(v) => {
            setTab(v);
            setPage(1);
          }}
          items={["all", "staff", "workers", "pending"].map((value) => ({
            value,
            label: t(value[0].toUpperCase() + value.slice(1)),
          }))}
        />
      <SearchBar
        autoSearch
        label={t("Search by name or email…")}
        value={draft}
        onChange={setDraft}
        onSearch={() => {
          setSearch(draft.trim());
          setPage(1);
        }}
      />
      <ResponsiveFields columns={2}>
        {(tab === "all" || tab === "staff") && (
          <OptionPicker
            hideLabel
            label={t("Role")}
            value={role}
            onChange={(v) => {
              setRole(v);
              setPage(1);
            }}
            options={[
              { value: "", label: t("All roles") },
              ...(roles.data ?? []).map((r) => ({
                value: r.id,
                label: t(humanizeRole(r.name)),
              })),
            ]}
          />
        )}
        {tab !== "pending" && (
          <OptionPicker
            hideLabel
            label={t("Status")}
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={["", "active", "inactive", "pending", "declined"].map(
              (value) => ({
                value,
                label: t(
                  value
                    ? value[0].toUpperCase() + value.slice(1)
                    : "Any status",
                ),
              }),
            )}
          />
        )}
      </ResponsiveFields>
      </View>
      {error ? (
        <ErrorState
          message={errorText(error, t("Unable to load. Try again."))}
          onRetry={refresh}
        />
      ) : busy ? (
        <LoadingState />
      ) : rows.length ? (
        <ResponsiveGrid max={3} minWidth={280}>
          {rows.map((row) => (
            <PersonCard key={row.user.id} row={row} />
          ))}
        </ResponsiveGrid>
      ) : (
        <EmptyState
          title={t("No team members found")}
          description={t("Try another search or invite someone to your team.")}
          icon={<Users size={24} />}
        />
      )}
      <Pagination
        total={Math.max(membersEnabled ? members.data?.total ?? 0 : 0, workersEnabled ? workers.data?.total ?? 0 : 0)} pageSize={20}
        page={page}
        hasMore={Boolean(
          (membersEnabled && members.data?.has_more) ||
            (workersEnabled && workers.data?.has_more),
        )}
        busy={members.isFetching || workers.isFetching}
        onChange={setPage}
        onRefresh={refresh}
      />
    </Screen>
  );
}
function PersonCard({ row }: { row: TeamPerson }) {
  const t = useT(),
    { colors, dark } = useTheme(), org = useOrganization(s => s.organization)!, actor = useSession(s => s.user);
  const [menu, setMenu] = useState(false);
  const name = `${row.user.first_name} ${row.user.last_name}`.trim(),
    branches = [
      ...new Set(
        [...(row.staff?.branches ?? []), ...(row.worker?.branches ?? [])].map(
          (b) => b.name,
        ),
      ),
    ];
  const status = (item: MemberSummary | WorkerSummary) =>
    item.invite_status !== "ACCEPTED"
      ? t(item.invite_status === "PENDING" ? "Pending" : "Declined")
      : item.is_active
        ? ""
        : t("Inactive");
  const open = (kind: "staff" | "worker", id: string, teamAction?: string) => {
    setMenu(false);
    router.push({ pathname: "/team/[kind]/[id]", params: { kind, id, ...(teamAction ? {teamAction} : {}) } });
  };
  const primaryBranch = [...(row.worker?.branches ?? []), ...(row.staff?.branches ?? [])].find(b => b.is_primary)?.name ?? branches[0];
  return (
    <View
      style={{
        backgroundColor: dark ? "#0f172a" : "#fff",
        borderWidth: 1,
        borderColor: dark ? "#1e293b" : "#e5e7eb",
        borderRadius: 16,
        padding: 16,
        gap: 12,
      }}
    >
      <Pressable accessibilityRole="button" accessibilityLabel={t("Open {{name}}", {name})} onPress={() => row.worker ? open("worker", row.worker.id) : row.staff && open("staff", row.staff.id)} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, paddingRight: 28 }}>
        {row.avatar_url ? (
          <Image
            source={{ uri: row.avatar_url }}
            style={{ width: 48, height: 48, borderRadius: 12 }}
          />
        ) : (
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: "#6366f1",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Label style={{ color: "#fff", fontFamily: fonts.bold }}>
              {(row.user.first_name[0] ?? "") + (row.user.last_name[0] ?? "")}
            </Label>
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Label style={{ fontFamily: fonts.semibold, fontSize: 14 }}>
            {name}
          </Label>
          <Label style={{ fontSize: 11, lineHeight: 16, color: colors["text-subtle"] }}>
            {row.user.email ?? "—"}
          </Label>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
              marginTop: 4,
            }}
          >
            {row.staff && (
              <Chip
                icon={<Shield size={12} color={colors["text-muted"]} />}
                text={[t(humanizeRole(row.staff.role.name)), status(row.staff)]
                  .filter(Boolean)
                  .join(" · ")}
              />
            )}
            {row.worker && (
              <Chip
                icon={<Scissors size={12} color={colors["text-muted"]} />}
                text={[row.worker.profession || t("Worker"), status(row.worker)]
                  .filter(Boolean)
                  .join(" · ")}
              />
            )}
          </View>
          {branches.length > 0 && (
            <Label style={{ fontSize: 11, lineHeight: 16, color: colors["text-muted"] }}>
              {primaryBranch}{branches.length > 1 ? ` +${branches.length - 1} ${t("more")}` : ""}
            </Label>
          )}
          {row.worker?.rating_average != null && (
            <Label style={{ fontSize: 11, lineHeight: 16, color: colors["text-muted"] }}>
              ★ {row.worker.rating_average.toFixed(1)} (
              {row.worker.rating_count})
            </Label>
          )}
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t("Actions for {{name}}", {name})} accessibilityState={{expanded: menu}} onPress={() => setMenu(true)} style={{position: "absolute", top: 8, right: 8, width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><MoreHorizontal size={16} color={colors["text-subtle"]}/></Pressable>
      <SheetPresence>{menu && <Sheet title={name} onClose={() => setMenu(false)}>
        {(["staff", "worker"] as const).map(kind => {
          const person = row[kind]; if (!person) return null;
          return <View key={kind} style={{gap: 4}}>
            <Label style={{fontSize: 10, lineHeight: 14, fontFamily: fonts.semibold, textTransform: "uppercase", letterSpacing: 1, color: colors["text-subtle"]}}>{t(kind === "staff" ? "Staff" : "Worker")}</Label>
            <Button variant="ghost" label={t(kind === "staff" ? "Edit staff" : "Edit worker")} leading={<Pencil size={16} color={colors["text-muted"]}/>} onPress={() => open(kind, person.id)}/>
            {(["resend", "toggle", "remove"] as const).map(action => {
              if (!teamShortcutAllowed(org, actor?.id, kind, person, action)) return null;
              const Icon = action === "resend" ? Send : action === "remove" ? Trash2 : ToggleLeft;
              const label = action === "resend" ? person.invite_status === "DECLINED" ? "Invite again" : "Resend invite" : action === "remove" ? kind === "staff" ? "Remove staff" : "Remove worker" : person.is_active ? "Deactivate" : "Activate";
              return <Button key={action} variant="ghost" label={t(label)} leading={<Icon size={16} color={action === "remove" ? colors.danger : colors["text-muted"]}/>} onPress={() => open(kind, person.id, action)}/>;
            })}
          </View>;
        })}
      </Sheet>}</SheetPresence>
    </View>
  );
}
function Chip({ icon, text }: { icon: React.ReactNode; text: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        backgroundColor: colors["surface-soft"],
      }}
    >
      {icon}
      <Label style={{ fontSize: 11, lineHeight: 16, color: colors["text-muted"] }}>
        {text}
      </Label>
    </View>
  );
}
