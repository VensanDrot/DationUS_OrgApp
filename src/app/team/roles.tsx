import { Plus, ShieldCheck, Users, LockKeyhole, SlidersHorizontal, History, Save, RotateCcw, Trash2 } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { SheetPresence } from "../../components/SheetPresence";
import { View, Pressable, useWindowDimensions } from "react-native";
import { RolePermissions, RoleHistory } from "../../components/RoleControls";
import { LoadingState } from "../../components/LoadingState";
import { refreshTeamAccess } from "../../lib/team/refreshAccess";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { requestLeave } from "../../lib/unsavedChanges";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useWorkspaceAction } from "../../hooks/useWorkspaceAction";
import { ActionFeedback } from "../../components/ActionFeedback";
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
    [selectedDraft, setDraft] = useState<OrgRole | null>(null),
    [tab, setTab] = useState<"configure" | "audit">("configure"),
    [reason, setReason] = useState(""),
    [confirm, setConfirm] = useState<"save" | "retire" | "restore" | null>(
      null,
    );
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
  const action = useWorkspaceAction([
    confirm === "retire" ? "DELETE_ROLE" : confirm === "restore" || draft?.id ? "UPDATE_ROLE" : "CREATE_ROLE",
  ], true);
  const save = {
    isPending: action.busy,
    reset: action.clearError,
    async mutate() {
      if (!draft || draft.is_fixed || !confirm || reason.trim().length < 3 ||
        (confirm === "retire" && draft.member_count > 0) ||
        (confirm === "save" && (!draft.is_active || draft.name.trim().length < 2))) return;
      const currentRole = q.data?.find(role => role.id === draft.id);
      if (draft.id && (!currentRole || currentRole.is_fixed ||
        (confirm === "restore" ? currentRole.is_active : !currentRole.is_active) ||
        (confirm === "retire" && currentRole.member_count > 0))) return;
      const result = await action.run(async () => {
        const url = `/orgs/${org.id}/roles`,
          body = {
            name: draft.name.trim(),
            description: draft.description?.trim() || null,
            permissions: draft.permissions,
            reason: reason.trim(),
          };
        if (confirm === "retire") await api.delete(`${url}/${draft.id}`, { data: { reason: reason.trim() } });
        else if (confirm === "restore") await api.post<OrgRole>(`${url}/${draft.id}/restore`, { reason: reason.trim() });
        else if (draft.id) await api.patch<OrgRole>(`${url}/${draft.id}`, body);
        else await api.post<OrgRole>(url, body);
        return true;
      });
      if (!result) return;
      setConfirm(null);
      setDraft(null);
      setReason("");
      try {
        await refreshTeamAccess();
      } catch {
        /* Permissions refresh retries on workspace reload. */
      }
    },
  };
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
  const dirty = !!draft && draftFingerprint !== originalFingerprint;
  useUnsavedChanges(
    dirty ? draftFingerprint : null,
    save.isPending,
  );
  const editable =
    !!draft &&
    !draft.is_fixed &&
    draft.is_active &&
    !save.isPending &&
    !action.uncertain &&
    permits(org, [draft.id ? "UPDATE_ROLE" : "CREATE_ROLE"], true);
  return (
    <Screen>
      <PageHeader
        title={t("Roles & permissions")}
        description={t(
          "Build reusable access profiles for staff, then handle rare exceptions on the person.",
        )}
        actions={draft && !draft.is_fixed && tab === "configure" ? <>
          <Button label={t(draft.id ? "Discard changes" : "Cancel")} variant="secondary"
            disabled={save.isPending || (!dirty && !!draft.id)}
            onPress={() => {
              setDraft(originalRole ? { ...originalRole } : null);
              setReason("");
              save.reset();
            }} />
          {draft.is_active ? <Button label={t("Save role")}
            leading={<Save size={16} color="#fff" />}
            disabled={!editable || !dirty || draft.name.trim().length < 2}
            onPress={() => { save.reset(); setReason(""); setConfirm("save"); }} />
          : <Button label={t("Restore role")} leading={<RotateCcw size={16} color="#fff" />}
            disabled={save.isPending || action.uncertain || !permits(org, ["UPDATE_ROLE"], true)}
            onPress={() => { save.reset(); setReason(""); setConfirm("restore"); }} />}
        </> : undefined}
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
          {(width >= 1280 || !draft || !!draft.id) && <View style={{ width: width >= 1280 ? 288 : "100%" }}>
            <Card style={{ padding: 12, borderRadius: 8, gap: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 8 }}>
                <View style={{ gap: 2 }}><Label style={{ fontSize: 14, fontWeight: "600" }}>{t("Role directory")}</Label>
                <Muted style={{ fontSize: 12 }}>{t("{{count}} access profiles", { count: q.data.length })}</Muted></View>
                <ShieldCheck size={20} color={colors.brand} />
              </View>
              {permits(org, ["CREATE_ROLE"], true) ? (
            <Button
              label={t("Create role")}
              disabled={save.isPending || action.uncertain}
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
          </View>}
          <View style={{ flex: 1, minWidth: 0, gap: 20 }}>
            {draft ? (
              <>
                <Card style={{ padding: 20, borderRadius: 8, gap: 16 }}>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={{ width:44, height:44, borderRadius:8, backgroundColor:colors["brand-subtle"], alignItems:"center", justifyContent:"center" }}><ShieldCheck size={20} color={colors.brand}/></View>
                  <View style={{flex:1,gap:8}}><View style={{flexDirection:"row",flexWrap:"wrap",gap:8,alignItems:"center"}}>
                    <Label style={{fontSize:18,fontWeight:"700"}}>{draft.id ? draft.name : t("New custom role")}</Label>
                    <Muted style={{fontSize:10,textTransform:"uppercase",backgroundColor:colors["surface-muted"],borderRadius:99,paddingHorizontal:8,paddingVertical:2}}>{t(draft.is_fixed ? "System" : "Custom")}</Muted>
                  </View>
                  <Muted>{draft.description || t(draft.is_fixed ? "A protected platform role with predefined access." : "Name the role, choose its access, and record why it is needed.")}</Muted>
                  <View style={{flexDirection:"row",flexWrap:"wrap",gap:12}}><Muted style={{fontSize:12}}>{t(draft.permissions.length === 1 ? "{{count}} permission" : "{{count}} permissions",{count:draft.permissions.length})}</Muted><Muted style={{fontSize:12}}>{t("{{count}} people assigned",{count:draft.member_count})}</Muted>{draft.is_fixed ? <Muted style={{fontSize:12}}>{t("Managed by Dation")}</Muted>:null}</View>
                  </View>
                  </View>
                  {!draft.is_active ? <Muted style={{ color: colors.danger }}>{t("Retired")}</Muted> : null}
                  {!draft.is_fixed && draft.is_active && !!draft.id && permits(org, ["DELETE_ROLE"], true) ?
                    <Button variant="ghost" label={t("Retire")} style={{ alignSelf: "flex-start" }}
                      leading={<Trash2 size={16} color={colors.text} />}
                      disabled={save.isPending || action.uncertain || draft.member_count > 0}
                      onPress={() => { save.reset(); setReason(""); setConfirm("retire"); }} /> : null}
                </Card>
                {tab === "configure" ? (
                  <>
                    {!draft.is_fixed ? <Card style={{ padding: 20, borderRadius: 8 }}>
                      <Label style={{fontSize:14,fontWeight:"600"}}>{t("Role details")}</Label>
                      <Muted style={{ fontSize: 12 }}>{t("Use a short name staff will recognize in assignments and audit history.")}</Muted>
                      <View style={{ flexDirection: width >= 640 ? "row" : "column", gap: 16 }}>
                        <View style={{ flex: 1 }}><Field
                          label={t("Role name")}
                          placeholder={t("Front desk")}
                          value={draft.name}
                          maxLength={100}
                          editable={editable}
                          onChangeText={(name) => setDraft({ ...draft, name })}
                        /></View>
                        <View style={{ flex: 1 }}><Field
                          label={t("Description")}
                          placeholder={t("What this role is responsible for")}
                          value={draft.description ?? ""}
                          maxLength={1000}
                          editable={editable}
                          onChangeText={(description) => setDraft({ ...draft, description })}
                        /></View>
                      </View>
                    </Card> : null}
                    <Card style={{ padding: 0, borderRadius: 8, gap: 0 }}>
                      <View style={{ padding: 20, gap: 4, borderBottomWidth: 1, borderColor: colors.border }}>
                        <Label style={{fontSize:14,fontWeight:"600"}}>{t("Access by area")}</Label>
                        <Muted style={{fontSize:12,lineHeight:20}}>{t("Actions automatically include their required view access. Turning view access off also removes connected actions.")} {t("Booking screens use View branches, View workers and View services. Creating bookings also needs View customers. Ask an administrator to update the role and check branch assignments.")}</Muted>
                      </View>
                      {catalog.data ? (
                        <RolePermissions
                          catalog={catalog.data}
                          value={draft.permissions}
                          disabled={!editable}
                          search=""
                          system={draft.is_fixed}
                          onChange={(permissions) =>
                            setDraft({ ...draft, permissions })
                          }
                        />
                      ) : null}
                    </Card>
                  </>
                ) : !draft.is_custom || !draft.id ? <Card><Label style={{fontSize:14,fontWeight:"600"}}>{t("System role history is managed by Dation")}</Label><Muted style={{fontSize:12}}>{t("Organization audit batches are available for saved custom roles.")}</Muted></Card> : history.isPending ? (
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
              ? "Confirm role changes"
              : confirm === "retire"
                ? "Retire custom role?"
                : "Restore custom role?",
          )}
          busy={save.isPending}
          onClose={() => setConfirm(null)}
        >
          <Muted>{t(confirm === "retire"
            ? "The role disappears from assignment choices. Its audit history is preserved."
            : "This action and its reason are retained in the organization audit history.")}</Muted>
          <Label>
            {draft.name} · {t(draft.permissions.length === 1 ? "{{count}} permission" : "{{count}} permissions", { count: draft.permissions.length })}
          </Label>
          <Field
            label={t(confirm === "retire" ? "Reason" : "Reason for change")}
            placeholder={t(confirm === "retire" ? "Why is this role no longer needed?" : "Explain why this role is changing")}
            multiline={confirm === "retire"}
            editable={!save.isPending && !action.uncertain}
            value={reason}
            maxLength={500}
            onChangeText={setReason}
          />
          <ActionFeedback action={action} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
          <Button label={t("Cancel")} variant="secondary" disabled={save.isPending} onPress={() => setConfirm(null)} />
          <Button
            label={t(confirm === "save" ? "Confirm and save" : confirm === "retire" ? "Retire role" : "Confirm and restore")}
            variant={confirm === "retire" ? "danger" : "primary"}
            disabled={save.isPending || action.uncertain || !action.allowed || reason.trim().length < 3 || (confirm === "retire" && draft.member_count > 0)}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
          </View>
        </Sheet>
      ) : null}</SheetPresence>
    </Screen>
  );
}
