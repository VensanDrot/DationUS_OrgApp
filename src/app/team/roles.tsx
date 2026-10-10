import { Plus, ShieldCheck, Users, LockKeyhole, SlidersHorizontal, History } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { SheetPresence } from "../../components/SheetPresence";
import { View, Pressable, useWindowDimensions } from "react-native";
import { RolePermissions, RoleHistory } from "../../components/RoleControls";
import { LoadingState } from "../../components/LoadingState";
import { refreshTeamAccess } from "../../lib/team/refreshAccess";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { requestLeave } from "../../lib/unsavedChanges";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "../../components/OrganizationGate";
import { PageHeader, ErrorState, Tabs } from "../../components/PageElements";
import { Screen, Card, Label, Muted, Button } from "../../components/ui";
import { Field } from "../../components/Field";
import { Sheet } from "../../components/Sheet";
import { api, errorText } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import type {
  OrgRole,
  PermissionCatalog,
  OrgRoleAuditResponse,
} from "../../types/permissions.types";
const roleLabel = (name: string) =>
  name
    .replace(/^ORG_/, "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());
export default function Page() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_ROLES"]}>
      <Content key={org?.id} />
    </OrganizationGate>
  );
}
function Content() {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    cache = useQueryClient(),
    [selectedDraft, setDraft] = useState<OrgRole | null>(null),
    [tab, setTab] = useState<"configure" | "audit">("configure"),
    [reason, setReason] = useState(""),
    [confirm, setConfirm] = useState<"save" | "retire" | "restore" | null>(
      null,
    ),
    [search, setSearch] = useState("");
  const q = useQuery({
    queryKey: ["org", org.id, "roles"],
    queryFn: async ({ signal }) =>
      (
        await api.get<OrgRole[]>(`/orgs/${org.id}/roles`, {
          params: { include_inactive: true },
          signal,
        })
      ).data,
  });
  const firstRole = q.data?.[0];
  const draft = selectedDraft ?? (firstRole ? { ...firstRole, name: firstRole.is_fixed ? roleLabel(firstRole.name) : firstRole.name } : null);
  const catalog = useQuery({
    queryKey: ["org", org.id, "permission-catalog"],
    queryFn: async ({ signal }) =>
      (
        await api.get<PermissionCatalog>(`/orgs/${org.id}/permissions`, {
          signal,
        })
      ).data,
  });
  const history = useQuery({
    queryKey: ["org", org.id, "role-history", draft?.id],
    enabled: tab === "audit" && !!draft?.id && !!draft.is_custom,
    queryFn: async ({ signal }) =>
      (
        await api.get<OrgRoleAuditResponse>(
          `/orgs/${org.id}/roles/${draft!.id}/history`,
          { signal },
        )
      ).data,
  });
  const save = useMutation({
    mutationFn: async () => {
      if (!draft || !confirm || reason.trim().length < 3)
        throw new Error("Review the role change first.");
      const url = `/orgs/${org.id}/roles`,
        body = {
          name: draft.name.trim(),
          description: draft.description?.trim() || null,
          permissions: draft.permissions,
          reason: reason.trim(),
        };
      if (confirm === "retire")
        return api.delete(`${url}/${draft.id}`, { data: { reason } });
      if (confirm === "restore")
        return api.post<OrgRole>(`${url}/${draft.id}/restore`, { reason });
      return draft.id
        ? api.patch<OrgRole>(`${url}/${draft.id}`, body)
        : api.post<OrgRole>(url, body);
    },
    onSuccess: async () => {
      setConfirm(null);
      setDraft(null);
      setReason("");
      await cache.invalidateQueries({ queryKey: ["org", org.id] });
      try {
        await refreshTeamAccess();
      } catch {
        /* Permissions refresh retries on workspace reload. */
      }
    },
  });
  const originalRole = q.data?.find((role) => role.id === draft?.id);
  const draftFingerprint = draft
    ? JSON.stringify([
        draft.name,
        draft.description ?? "",
        [...draft.permissions].sort(),
      ])
    : null;
  const originalFingerprint = originalRole
    ? JSON.stringify([
        originalRole.is_fixed
          ? roleLabel(originalRole.name)
          : originalRole.name,
        originalRole.description ?? "",
        [...originalRole.permissions].sort(),
      ])
    : null;
  useUnsavedChanges(
    draft && draftFingerprint !== originalFingerprint ? draftFingerprint : null,
    save.isPending,
  );
  const editable =
    !!draft &&
    !draft.is_fixed &&
    draft.is_active &&
    permits(org, [draft.id ? "UPDATE_ROLE" : "CREATE_ROLE"], true);
  return (
    <Screen>
      <PageHeader
        title={t("Roles & permissions")}
        description={t(
          "Build reusable access profiles for staff, then handle rare exceptions on the person.",
        )}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { value: "configure", label: t("Configure"), icon: <SlidersHorizontal size={16} color={colors.text} /> },
        { value: "audit", label: t("Audit history"), icon: <History size={16} color={colors.text} /> },
      ]} />
      {q.error || catalog.error ? (
        <ErrorState
          message={errorText(
            q.error || catalog.error,
            t("Unable to load. Try again."),
          )}
          onRetry={() => {
            void q.refetch();
            void catalog.refetch();
          }}
        />
      ) : q.isPending || catalog.isPending ? (
        <LoadingState />
      ) : (
        <View
          style={{ flexDirection: width >= 1280 ? "row" : "column", gap: 20 }}
        >
          <View style={{ width: width >= 1280 ? 288 : "100%" }}>
            <Card style={{ padding: 12, borderRadius: 8, gap: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 8 }}>
                <View style={{ gap: 2 }}><Label style={{ fontSize: 14, fontWeight: "600" }}>{t("Role directory")}</Label>
                <Muted style={{ fontSize: 12 }}>{t("{{count}} access profiles", { count: q.data.length })}</Muted></View>
                <ShieldCheck size={20} color={colors.brand} />
              </View>
              {permits(org, ["CREATE_ROLE"], true) ? (
            <Button
              label={t("Create role")}
              leading={<Plus size={16} color={"#fff"} />}
              onPress={() => {
                requestLeave(() => {
                  setDraft({
                    id: "",
                    name: "",
                    description: "",
                    is_fixed: false,
                    is_active: true,
                    is_custom: true,
                    permissions: [],
                    member_count: 0,
                  });
                  setTab("configure");
                });
              }}
            />
              ) : null}
              {[true, false].map((fixed) => <View key={String(fixed)} style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 8 }}>
                  <Muted style={{ fontSize: 10, fontWeight: "600", textTransform: "uppercase" }}>{t(fixed ? "System roles" : "Custom roles")}</Muted>
                  {!fixed ? <Muted style={{ fontSize: 10 }}>{q.data.filter(r => r.is_custom).length}</Muted> : null}
                </View>
                {q.data.filter(role => fixed ? role.is_fixed : role.is_custom).map(role => <Pressable key={role.id}
                  accessibilityRole="button" accessibilityState={{ selected: draft?.id === role.id }}
                  onPress={() => requestLeave(() => { setDraft({ ...role, name: role.is_fixed ? roleLabel(role.name) : role.name }); setTab("configure"); })}
                  style={({pressed}) => ({ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, gap: 4, backgroundColor: draft?.id === role.id ? colors["brand-subtle"] : pressed ? colors["surface-hover"] : "transparent" })}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                    <Label style={{ fontSize: 14, fontWeight: "600", flex: 1 }}>{role.is_fixed ? roleLabel(role.name) : role.name}</Label>
                    {role.is_fixed ? <LockKeyhole size={14} color={colors["text-subtle"]} /> : !role.is_active ? <Muted style={{fontSize:10}}>{t("Retired")}</Muted> : null}
                  </View>
                  <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Users size={14} color={colors["text-muted"]} /><Muted style={{ fontSize: 12 }}>{t("{{count}} assigned", { count: role.member_count })}</Muted></View>
                </Pressable>)}
                {!fixed && q.data.every(r => !r.is_custom) ? <Muted style={{ fontSize: 12, lineHeight: 20, padding: 8 }}>{t("No custom roles yet. Create one for a responsibility that the system roles do not cover.")}</Muted> : null}
              </View>)}
            </Card>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 20 }}>
            {draft ? (
              <>
                <Card style={{ padding: 20, borderRadius: 8, flexDirection: "row", gap: 12 }}>
                  <View style={{ width:44, height:44, borderRadius:8, backgroundColor:colors["brand-subtle"], alignItems:"center", justifyContent:"center" }}><ShieldCheck size={20} color={colors.brand}/></View>
                  <View style={{flex:1,gap:8}}><View style={{flexDirection:"row",flexWrap:"wrap",gap:8,alignItems:"center"}}>
                    <Label style={{fontSize:18,fontWeight:"700"}}>{draft.id ? draft.name : t("New custom role")}</Label>
                    <Muted style={{fontSize:10,textTransform:"uppercase",backgroundColor:colors["surface-muted"],borderRadius:99,paddingHorizontal:8,paddingVertical:2}}>{t(draft.is_fixed ? "System" : "Custom")}</Muted>
                  </View>
                  <Muted>{draft.description || t(draft.is_fixed ? "A protected platform role with predefined access." : "Name the role, choose its access, and record why it is needed.")}</Muted>
                  <View style={{flexDirection:"row",flexWrap:"wrap",gap:12}}><Muted style={{fontSize:12}}>{t("{{count}} permissions",{count:draft.permissions.length})}</Muted><Muted style={{fontSize:12}}>{t("{{count}} people assigned",{count:draft.member_count})}</Muted>{draft.is_fixed ? <Muted style={{fontSize:12}}>{t("Managed by Dation")}</Muted>:null}</View>
                  </View>
                </Card>
                {tab === "configure" ? (
                  <>
                    {!draft.is_fixed ? <Card style={{ padding: 20, borderRadius: 8 }}>
                      <Label style={{fontSize:14,fontWeight:"600"}}>{t("Role details")}</Label>
                      <Field
                        label={t("Role name")}
                        value={draft.name}
                        maxLength={100}
                        editable={editable}
                        onChangeText={(name) => setDraft({ ...draft, name })}
                      />
                      <Field
                        label={t("Description")}
                        value={draft.description ?? ""}
                        maxLength={1000}
                        multiline
                        editable={editable}
                        onChangeText={(description) =>
                          setDraft({ ...draft, description })
                        }
                      />
                      {draft.is_fixed ? (
                        <Muted>{t("Built-in roles cannot be edited.")}</Muted>
                      ) : null}
                      <Muted>
                        {draft.member_count} · {t("Members")}
                      </Muted>
                      {editable ? (
                        <Button
                          label={t("Save changes")}
                          disabled={draft.name.trim().length < 2}
                          onPress={() => {
                            save.reset();
                            setReason("");
                            setConfirm("save");
                          }}
                        />
                      ) : null}
                      {!draft.is_fixed &&
                      draft.id &&
                      permits(
                        org,
                        [draft.is_active ? "DELETE_ROLE" : "UPDATE_ROLE"],
                        true,
                      ) ? (
                        <Button
                          variant="outline"
                          label={t(
                            draft.is_active ? "Retire role" : "Restore role",
                          )}
                          disabled={draft.is_active && draft.member_count > 0}
                          onPress={() => {
                            save.reset();
                            setReason("");
                            setConfirm(draft.is_active ? "retire" : "restore");
                          }}
                        />
                      ) : null}
                    </Card> : null}
                    <Card style={{ padding: 0, borderRadius: 8, gap: 0 }}>
                      <View style={{ padding: 20, gap: 4, borderBottomWidth: 1, borderColor: colors.border }}>
                        <Label style={{fontSize:14,fontWeight:"600"}}>{t("Access by area")}</Label>
                        <Muted style={{fontSize:12,lineHeight:20}}>{t("Actions automatically include their required view access. Turning view access off also removes connected actions.")}</Muted>
                      </View>
                      {!draft.is_fixed ? <View style={{padding:16}}><Field
                        label={t("Search permissions")}
                        value={search}
                        onChangeText={setSearch}
                      /></View> : null}
                      {catalog.data ? (
                        <RolePermissions
                          catalog={catalog.data}
                          value={draft.permissions}
                          disabled={!editable}
                          search={search}
                          system={draft.is_fixed}
                          onChange={(permissions) =>
                            setDraft({ ...draft, permissions })
                          }
                        />
                      ) : null}
                    </Card>
                  </>
                ) : !draft.is_custom || !draft.id ? <Card><Muted>{t("Audit history is available for custom roles.")}</Muted></Card> : history.isPending ? (
                  <LoadingState />
                ) : history.error ? (
                  <ErrorState
                    message={errorText(
                      history.error,
                      t("Unable to load. Try again."),
                    )}
                    onRetry={() => {
                      void history.refetch();
                    }}
                  />
                ) : (
                  <RoleHistory events={history.data?.events ?? []} />
                )}
              </>
            ) : null}
          </View>
        </View>
      )}
      <SheetPresence>{confirm && draft ? (
        <Sheet
          title={t(
            confirm === "save"
              ? "Save changes"
              : confirm === "retire"
                ? "Retire role"
                : "Restore role",
          )}
          busy={save.isPending}
          onClose={() => setConfirm(null)}
        >
          <Label>
            {draft.name} · {draft.permissions.length} {t("Permissions")}
          </Label>
          <Field
            label={t("Reason for change")}
            value={reason}
            maxLength={500}
            onChangeText={setReason}
          />
          {save.error ? (
            <Label accessibilityRole="alert">
              {errorText(save.error, t("Unable to save. Try again."))}
            </Label>
          ) : null}
          <Button
            label={t("Confirm")}
            disabled={reason.trim().length < 3}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </Screen>
  );
}
