import { inviteDelivery } from "../../../lib/team/inviteDelivery";
import { isAxiosError } from "axios";
import { WorkerPermissions } from "../../../components/team/WorkerPermissions";
import { WorkerInvitationBanner } from "../../../components/team/WorkerInvitationBanner";
import { profileBranches, profileSnapshot } from "../../../lib/team/profile";
import { TranslationStatusNotice } from "../../../components/TranslationStatusNotice";
import { TabPanel } from "../../../components/TabPanel";
import { Scissors } from "lucide-react-native";
import { useTheme } from "../../../design/theme";
import { teamShortcutAllowed } from "../../../lib/team/shortcuts";
import { SheetPresence } from "../../../components/SheetPresence";
import { OrganizationTranslations } from "../../../components/OrganizationTranslations";
import { WorkerSchedules } from "../../../components/Schedules";
import { RecordActivity } from "../../../components/RecordActivity";
import { canManagePhotos } from "../../../lib/photos";
import { LoadingState } from "../../../components/LoadingState";
import { View, useWindowDimensions } from "react-native";
import { PageBackLink } from "../../../components/PageBackLink";
import type { PermissionDraft } from "../../../components/team/MemberPermissions";
import { MemberPermissions } from "../../../components/team/MemberPermissions";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { Screen, Label, Muted, Button } from "../../../components/ui";
import {
  PageHeader,
  ErrorState,
  Tabs,
  EmptyState,
} from "../../../components/PageElements";
import {
  SettingsCard as Card,
  SettingsCardTitle as Heading,
} from "../../../components/SettingsCard";
import { Field } from "../../../components/Field";
import { ToggleField } from "../../../components/ToggleField";
import { CheckField, OptionPicker } from "../../../components/WorkflowControls";
import {
  BranchSelection,
  type BranchChoice,
} from "../../../components/team/BranchSelection";
import { Sheet } from "../../../components/Sheet";
import { api, errorText, useSession } from "../../../lib/session";
import { useOrganization, permits } from "../../../lib/organizations";
import { useT } from "../../../lib/i18n";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";
import { requestLeave } from "../../../lib/unsavedChanges";
import {
  assignableRoles,
  humanizeRole,
  needsBranch,
} from "../../../lib/team/model";
import { refreshTeamAccess } from "../../../lib/team/refreshAccess";
import type { Member, Worker } from "../../../types/team.types";
import type {
  OrgRole,
  MemberAccessAuditResponse,
  MemberPermissionDetails,
} from "../../../types/permissions.types";
type Person = Member | Worker;
export default function Profile() {
  const org = useOrganization((s) => s.organization),
    { kind, id } = useLocalSearchParams<{ kind: string; id: string }>(),
    t = useT();
  return (
    <OrganizationGate permissions={["VIEW_WORKERS"]}>
      {kind !== "staff" && kind !== "worker" ? (
        <Screen>
          <EmptyState title={t("Not found")} />
        </Screen>
      ) : (
        org && <Content key={`${org.id}:${kind}:${id}`} kind={kind} id={id} />
      )}
    </OrganizationGate>
  );
}
function Content({ kind, id }: { kind: "staff" | "worker"; id: string }) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    [tab, setTab] = useState("profile");
  const [inviteNotice, setInviteNotice] = useState("");
  const actorId = useSession((s) => s.user?.id);
  const accessContext = {
    actorId,
    branchScope: org.branch_scope ? [...org.branch_scope].sort() : null,
    permissions: [...(org.effective_permissions ?? [])].sort(),
  };
  const query = useQuery({
    queryKey: ["org", org.id, kind, id, accessContext],
    queryFn: async () =>
      (
        await api.get<Person>(
          `/orgs/${org.id}/${kind === "staff" ? "members" : "workers"}/${id}`,
        )
      ).data,
    refetchOnWindowFocus: false,
  });
  const history = useQuery({
    queryKey: ["org", org.id, "member-history", id, accessContext],
    queryFn: async () =>
      (
        await api.get<MemberAccessAuditResponse>(
          `/orgs/${org.id}/members/${id}/access-history`,
        )
      ).data,
    enabled:
      kind === "staff" && tab === "history" && permits(org, ["VIEW_ROLES"]),
  });
  const accessDenied = isAxiosError(query.error) && [401, 403, 404].includes(query.error.response?.status ?? 0);
  const person = accessDenied ? undefined : query.data;
  const header = (actions?: ReactNode) => (<>
      <PageBackLink href="/team" label="Team" />
      <PageHeader
        actions={actions}
        title={
          person
            ? `${person.user.first_name} ${person.user.last_name} · ${t(kind === "worker" ? "Worker" : "Staff")}`
            : t(kind === "staff" ? "Staff access" : "Worker profile")
        }
        description={t(
          kind === "worker"
            ? "Booking-facing profile and branches."
            : "Change role and branch scope.",
        )}
      />
      {inviteNotice && <Label accessibilityRole="alert">{t(inviteNotice)}</Label>}
      {kind === "worker" &&
      person &&
      canManagePhotos(org, "workers", id, (person as Worker).branches) ? (
        <Button
          variant="outline"
          label={t("Worker photo")}
          onPress={() =>
            requestLeave(() =>
              router.push({
                pathname: "/photos/[kind]/[id]",
                params: { kind: "workers", id },
              }),
            )
          }
        />
      ) : null}
      {(kind === "worker" || permits(org, ["VIEW_ROLES"])) && (
        <Tabs
          value={tab}
          onChange={(v) => requestLeave(() => setTab(v))}
          items={[
            {
              value: "profile",
              label: t(kind === "staff" ? "Configure" : "Profile"),
            },
            ...(kind === "staff"
              ? [{ value: "history", label: t("Audit history") }]
              : [
                  { value: "permissions", label: t("Worker access") },
                  { value: "schedule", label: t("Schedule") },
                  { value: "reviews", label: t("Reviews") },
                  ...(permits(org, ["MANAGE_ORG_SETTINGS"], true)
                    ? [{ value: "translations", label: t("Translations") }]
                    : []),
                ]),
          ]}
        />
      )}
      {kind === "worker" && person && "permissions" in person ? <WorkerInvitationBanner worker={person} onNotice={setInviteNotice}/> : null}
    </>);
  const readError = query.error ? <ErrorState
    message={errorText(query.error, t("Unable to load. Try again."))}
    onRetry={() => void query.refetch()}
  /> : null;
  const panel = (accessDenied ? readError : tab === "history" ? (
        history.isPending ? (
          <LoadingState />
        ) : history.error ? (
          <ErrorState
            message={errorText(history.error, t("Unable to load. Try again."))}
            onRetry={() => void history.refetch()}
          />
        ) : history.data?.events.length ? (
          history.data.events.map((event) => (
            <Card key={`${event.kind}:${event.id}`}>
              <Label>
                {t(humanizeRole(event.action))}
                {event.permission
                  ? ` · ${t(humanizeRole(event.permission))}`
                  : ""}
              </Label>
              <Muted>
                {new Date(event.changed_at).toLocaleString()} ·{" "}
                {event.actor?.name ?? t("System")}
              </Muted>
              {event.reason && <Label>{event.reason}</Label>}
              {event.details?.role && (
                <Muted>
                  {humanizeRole(event.details.role.from?.name ?? "—")} →{" "}
                  {humanizeRole(event.details.role.to?.name ?? "—")}
                </Muted>
              )}
              {event.details?.branches && (
                <Muted>
                  {event.details.branches.to.map((b) => b.name).join(", ") ||
                    t("All branches")}
                </Muted>
              )}
            </Card>
          ))
        ) : (
          <EmptyState title={t("No results found.")} />
        )
      ) : query.isPending ? (
        <LoadingState />
      ) : query.error && !person ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => void query.refetch()}
        />
      ) : (
        person &&
        (tab === "translations" &&
        permits(org, ["MANAGE_ORG_SETTINGS"], true) ? (
          <OrganizationTranslations
            orgId={org.id}
            entityType="WORKER"
            sourceFields={[{label:"Profession",value:"profession" in person?person.profession:undefined},{label:"About",value:"about" in person?person.about:undefined}]}
            entityId={id}
          />
        ) : tab === "schedule" && "permissions" in person ? (
          <WorkerSchedules worker={person} />
        ) : tab === "reviews" && kind === "worker" ? (
          <RecordActivity kind="workers" id={id} reviews />
        ) : tab === "permissions" && "role" in person ? (
          <MemberPermissions memberId={person.id} />
        ) : tab === "permissions" && "permissions" in person ? (
          <WorkerPermissions key={profileSnapshot(person)} worker={person} />
        ) : (
          <Editor key={profileSnapshot(person)} onInviteNotice={setInviteNotice} person={person} kind={kind} />
        ))
      ));
  if (kind === "worker" && person) return (
    <Screen>{readError}<Editor key={profileSnapshot(person)} onInviteNotice={setInviteNotice} person={person} kind={kind} renderHeader={header} activeTab={tab} secondaryContent={panel}/></Screen>
  );
  return <Screen>{header()}{person ? readError : null}<TabPanel value={tab} style={{gap:24}}>{panel}</TabPanel></Screen>;
}
function Editor({
  onInviteNotice,
  person,
  kind,
  renderHeader,
  activeTab = "profile",
  secondaryContent,
}: {
  onInviteNotice: (message: string) => void;
  activeTab?: string;
  secondaryContent?: ReactNode;
  renderHeader?: (actions: ReactNode) => ReactNode;
  person: Person;
  kind: "staff" | "worker";
}) {
  const { width } = useWindowDimensions(), {colors} = useTheme();
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    actor = useSession((s) => s.user),
    cache = useQueryClient(),
    staff = "role" in person;
  const {teamAction} = useLocalSearchParams<{teamAction?: string}>();
  const [branches, setBranches] = useState<BranchChoice[]>(
    profileBranches(person.branches),
  );
  const [roleId, setRoleId] = useState(staff ? person.role.id : ""),
    [profession, setProfession] = useState(
      !staff ? (person.profession ?? "") : "",
    ),
    [about, setAbout] = useState(!staff ? (person.about ?? "") : ""),
    [show, setShow] = useState(!staff && person.show_on_booking),
    [tips, setTips] = useState(!staff && person.accepts_tips),
    [sms, setSms] = useState(!staff && person.enable_sms),
    [confirm, setConfirm] = useState<
      "save" | "toggle" | "remove" | "resend" | null
    >(() => teamAction && teamShortcutAllowed(org, actor?.id, kind, person, teamAction) && (teamAction !== "resend" || person.latest_invite) ? teamAction as "toggle" | "remove" | "resend" : null),
    [reason, setReason] = useState(""),
    [ack, setAck] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [removed, setRemoved] = useState(false);
  const roles = useQuery({
    queryKey: ["org", org.id, "active-roles"],
    queryFn: async () =>
      (await api.get<OrgRole[]>(`/orgs/${org.id}/roles`)).data,
    enabled: staff,
  });
  const permissions = useQuery({
    queryKey: ["org", org.id, "member-permissions", person.id],
    queryFn: async () =>
      (
        await api.get<MemberPermissionDetails>(
          `/orgs/${org.id}/members/${person.id}/permissions`,
        )
      ).data,
    enabled: staff && permits(org, ["VIEW_ROLES"]),
  });
  const ownStaff = staff && person.user.id === actor?.id,
    editable = permits(org, ["UPDATE_WORKER"]) && !ownStaff;
  useEffect(() => {
    if (teamAction) router.setParams({teamAction: undefined});
  }, [teamAction]);
  const [permissionDraft, setPermissionDraft] = useState<PermissionDraft>();
  const [permissionReset, setPermissionReset] = useState(0);
  const roleChanging = staff && roleId !== person.role.id;
  const originalBranches = profileBranches(person.branches).map(b=>b.id);
  const selectedBranches = branches.map(branch => branch.id);
  // Only worker assignments give the first branch a distinct meaning.
  const branchChanged = (!staff && selectedBranches[0] !== originalBranches[0]) ||
    JSON.stringify([...selectedBranches].sort()) !== JSON.stringify([...originalBranches].sort());
  const dirty = staff
    ? roleChanging || branchChanged || !!permissionDraft?.dirty
    : branchChanged ||
      profession !== (person.profession ?? "") ||
      about !== (person.about ?? "") ||
      show !== person.show_on_booking ||
      tips !== person.accepts_tips ||
      sms !== person.enable_sms;
  const fingerprint = JSON.stringify([
    roleId,
    branches,
    profession,
    about,
    show,
    tips,
    sms,
    permissionDraft,
  ]);
  const available = assignableRoles(roles.data ?? [], org),
    selectedRole = roles.data?.find((r) => r.id === roleId);
  const base = `/orgs/${org.id}/${staff ? "members" : "workers"}/${person.id}`;
  const flight = useRef(false),
    writeStarted = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const assertAccess = () => {
    const state = useOrganization.getState(),
      current = state.organization;
    const permission =
      confirm === "remove"
        ? "DELETE_WORKER"
        : confirm === "resend"
          ? "INVITE_WORKER"
          : "UPDATE_WORKER";
    if (
      useSession.getState().user?.id !== actor?.id ||
      state.mode !== "management" ||
      current?.id !== org.id ||
      !permits(current, [permission]) ||
      (confirm === "resend" && !teamShortcutAllowed(current, actor?.id, kind, person, "resend")) ||
      (staff && person.user.id === actor?.id && confirm !== "resend")
    )
      throw new Error(t("Your access changed. Refresh and try again."));
    if (
      current.branch_scope &&
      person.branches.some(
        (b) =>
          (!("is_active" in b) || b.is_active) &&
          !current.branch_scope!.includes(b.branch_id),
      )
    )
      throw new Error(t("Your access changed. Refresh and try again."));
    if (confirm === "save" && branchChanged && !permits(current, ["VIEW_BRANCHES"]))
      throw new Error(t("View branches permission is required to change branch assignments."));
    if (
      staff &&
      confirm === "save" &&
      (roleChanging || permissionDraft?.dirty) &&
      !permits(current, ["ASSIGN_ROLE"])
    )
      throw new Error(t("Your access changed. Refresh and try again."));
  };
  const action = useMutation({
    mutationFn: async () => {
      assertAccess();
      if (uncertain || !confirm)
        throw new Error(t("Refresh before making further changes."));
      const current = (await api.get<Person>(base)).data;
      assertAccess();
      if (profileSnapshot(current) !== profileSnapshot(person))
        throw new Error(t("This record changed. Refresh and try again."));
      if (
        staff &&
        confirm === "save" &&
        permits(org, ["VIEW_ROLES", "ASSIGN_ROLE"]) &&
        (permissionDraft?.roleId !== roleId || permissionDraft.conflicts)
      )
        throw new Error(t("Review the permission changes before saving."));
      writeStarted.current = true;
      if (confirm === "resend")
        return inviteDelivery(api.post(`/orgs/${org.id}/team/invites/${person.latest_invite!.id}/resend`));
      if (confirm === "remove")
        return api.delete(base, { data: { reason: reason.trim() || null } });
      if (confirm === "toggle")
        return api.post(base + "/toggle", {
          is_active: !person.is_active,
          reason: reason.trim() || null,
        });
      if (staff)
        return api.patch(base, {
          ...(roleChanging ? { role_id: roleId } : {}),
          ...(branchChanged ? { branch_ids: branches.map((b) => b.id) } : {}),
          ...(selectedRole?.name !== "ORG_OWNER" && permissionDraft?.roleId === roleId &&
          (permissionDraft.dirty || roleChanging) &&
          permits(org, ["VIEW_ROLES", "ASSIGN_ROLE"])
            ? { permission_overrides: permissionDraft.overrides }
            : {}),
          reason: reason.trim(),
          confirmed: true,
          confirm_role_change_clears_overrides: roleChanging && ack,
        });
      return api.patch(base, {
        ...(profession !== (person.profession ?? "") ? { profession: profession.trim() || null } : {}),
        ...(about !== (person.about ?? "") ? { about: about.trim() || null } : {}),
        ...(org.branch_scope == null && show !== person.show_on_booking ? { show_on_booking: show } : {}),
        ...(tips !== person.accepts_tips ? { accepts_tips: tips } : {}),
        ...(sms !== person.enable_sms ? { enable_sms: sms } : {}),
        ...(branchChanged ? { branch_ids: branches.map((b) => b.id) } : {}),
      });
    },
    onError: (e) => {
      const status = (e as { response?: { status?: number } }).response?.status;
      if (writeStarted.current && (!status || status === 408 || status >= 500))
        setUncertain(true);
    },
    onSettled: () => {
      flight.current = false;
    },
    onSuccess: async (result) => {
      if (
        useSession.getState().user?.id !== actor?.id ||
        useOrganization.getState().organization?.id !== org.id
      )
        return;
      const removed = confirm === "remove";
      setConfirm(null);
      if (confirm === "resend") {
        onInviteNotice(result === "saved"
          ? "The invitation was saved, but email delivery could not be confirmed. Use Resend invite to try again."
          : "Invitation sent");
      } else setNotice("Changes saved.");
      // Invalidation reloads the successful record only; no optimistic staff access changes.
      await cache.invalidateQueries({
        queryKey: ["org", org.id],
        refetchType: removed ? "none" : "active",
      });
      if (removed) setRemoved(true);
      try {
        await refreshTeamAccess();
      } catch {
        /* Next workspace refresh rechecks access. */
      }
    },
  });
  useUnsavedChanges(activeTab === "profile" && dirty ? fingerprint : null, action.isPending);
  // Tabs confirm leaving before they change; retain the shared header/motion host,
  // but clear a discarded profile draft just as unmounting the form would.
  const [observedTab, setObservedTab] = useState(activeTab);
  if (observedTab !== activeTab) {
    setObservedTab(activeTab);
    setBranches(profileBranches(person.branches));
    setProfession(!staff ? person.profession ?? "" : "");
    setAbout(!staff ? person.about ?? "" : "");
    setShow(!staff && person.show_on_booking);
    setTips(!staff && person.accepts_tips);
    setSms(!staff && person.enable_sms);
  }
  const open = (next: NonNullable<typeof confirm>) => {
    action.reset();
    if (next === "resend") onInviteNotice("");
    setError("");
    setReason("");
    setAck(false);
    setConfirm(next);
  };
  const review = () => {
    setError("");
    if (
      (staff ? needsBranch(selectedRole?.name ?? person.role.name, org.branch_scope) : branchChanged) &&
      !branches.length
    ) {
      setError(
        staff
          ? "This staff role needs at least one branch."
          : "A worker needs at least one branch.",
      );
      return;
    }
    open("save");
  };
  const controls = editable ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <Button
                  variant="secondary"
                  label={t("Discard changes")}
                  disabled={!dirty || action.isPending}
                  onPress={() =>
                    requestLeave(() => {
                      setBranches(
                        profileBranches(person.branches),
                      );
                      setRoleId(staff ? person.role.id : "");
                      setProfession(!staff ? (person.profession ?? "") : "");
                      setAbout(!staff ? (person.about ?? "") : "");
                      setShow(!staff && person.show_on_booking);
                      setTips(!staff && person.accepts_tips);
                      setSms(!staff && person.enable_sms);
                      setPermissionDraft(undefined);
                      setPermissionReset((v) => v + 1);
                    })
                  }
                />
                <Button
                  label={t(staff ? "Review changes" : "Save changes")}
                  disabled={
                    !dirty ||
                    action.isPending ||
                    !!permissionDraft?.conflicts ||
                    (staff &&
                      permits(org, ["VIEW_ROLES", "ASSIGN_ROLE"]) &&
                      (permissions.isPending ||
                        permissionDraft?.roleId !== roleId))
                  }
                  onPress={review}
                />
              </View>
            ) : null;
  if (removed)
    return (
      <Card>
        <Heading>{t("Access removed")}</Heading>
        <Muted>{t("Their historical records are preserved.")}</Muted>
        <Button
          label={t("Back to team")}
          onPress={() => router.replace("/team")}
        />
      </Card>
    );
  return (
    <>
      {renderHeader?.(activeTab === "profile" ? controls : null)}
      <TabPanel value={activeTab} style={{gap:24}}>
      {activeTab !== "profile" ? secondaryContent : (
      <View
        style={{ flexDirection: width >= 1280 ? "row" : "column", gap: 24 }}
      >
        <View style={{ flex: staff ? 0.8 : 3, minWidth: 0, gap: 20 }}>
          {!staff?<TranslationStatusNotice orgId={org.id} entityType="WORKER" entityId={person.id} monitorStatus={permits(org,["MANAGE_ORG_SETTINGS"],true)} sourceChanged={profession!==(person.profession??"")||about!==(person.about??"")}/>:null}
          <Card>
            <Heading>{t(staff ? "Base access" : "Profile")}</Heading>
            <Label>
              {t(
                person.invite_status === "PENDING"
                  ? "Pending"
                  : person.invite_status === "DECLINED"
                    ? "Declined"
                    : person.is_active
                      ? "Active"
                      : "Inactive",
              )}
            </Label>
            {ownStaff && (
              <Muted>{t("You cannot change your own staff access.")}</Muted>
            )}
            {staff ? (
              <>
                {roles.error ? (
                  <ErrorState
                    message={errorText(
                      roles.error,
                      t("Unable to load. Try again."),
                    )}
                    onRetry={() => void roles.refetch()}
                  />
                ) : (
                  <OptionPicker
                    label={t("Role")}
                    value={roleId}
                    disabled={
                      !editable ||
                      !permits(org, ["ASSIGN_ROLE"]) ||
                      action.isPending
                    }
                    onChange={id => { setRoleId(id); if (available.find(role => role.id === id)?.name === "ORG_OWNER") setBranches([]); }}
                    options={[
                      ...available,
                      ...(!available.some((r) => r.id === person.role.id)
                        ? [{ id: person.role.id, name: person.role.name }]
                        : []),
                    ].map((r) => ({
                      value: r.id,
                      label: t(humanizeRole(r.name)),
                    }))}
                  />
                )}
                {roleChanging && (
                  <Muted>
                    {t(
                      "The selected role becomes the new baseline. The permission switches shown on this page are applied in the same transaction.",
                    )}
                  </Muted>
                )}
              </>
            ) : (
              <>
                <Field
                  label={t("Profession")}
                  placeholder={t("e.g. Senior Barber")}
                  maxLength={255}
                  value={profession}
                  onChangeText={setProfession}
                  editable={editable && !action.isPending}
                />
                <Field
                  label={t("About")}
                  placeholder={t("Short bio shown on the public booking page…")}
                  style={{minHeight:100,textAlignVertical:"top"}}
                  maxLength={1000}
                  multiline
                  value={about}
                  onChangeText={setAbout}
                  editable={editable && !action.isPending}
                />
              </>
            )}
          </Card>
          <Card>
            <Heading>{t("Branches")}</Heading>
            <Muted>
              {t(
                staff
                  ? "Branches this person can manage."
                  : "Where this worker takes bookings.",
              )}
            </Muted>
            <Label>{t("Assigned branches")}</Label>
            {editable &&
            permits(org, ["VIEW_BRANCHES"]) &&
            (!staff || selectedRole?.name !== "ORG_OWNER") ? (
              <BranchSelection
                orgId={org.id}
                primaryFirst={!staff}
                value={branches}
                onChange={setBranches}
                disabled={action.isPending}
              />
            ) : (
              <Muted>
                {branches.map((b) => b.label).join(", ") || t("All branches")}
              </Muted>
            )}
            {error && <Label accessibilityRole="alert">{t(error)}</Label>}
            {notice && <Label accessibilityRole="alert">{t(notice)}</Label>}
            {!renderHeader ? controls : null}
          </Card>
        </View>
        <View style={{ flex: staff ? 1.35 : 2, minWidth: 0, gap: 20 }}>
          {!staff ? (
            <Card>
              <Heading>{t("Preferences")}</Heading>
              <ToggleField
                label={t("Show on booking page")}
                description={t("Customers can pick this worker when booking.")}
                value={show}
                onChange={setShow}
                disabled={org.branch_scope != null || !editable || action.isPending}
              />
              <ToggleField
                label={t("Accepts tips")}
                description={t("Show a tip option after checkout.")}
                value={tips}
                onChange={setTips}
                disabled={!editable || action.isPending}
              />
              <ToggleField
                label={t("SMS notifications")}
                value={false}
                onChange={() => {}}
                disabled
              />
              <Muted>
                {t(
                  "Text-message delivery isn’t available yet. Email notifications remain active.",
                )}
              </Muted>
            </Card>
          ) : null}
          {!staff?<Card><Heading>{t("Summary")}</Heading><View style={{flexDirection:"row",gap:12}}><View style={{padding:8,borderRadius:12,backgroundColor:colors["brand-subtle"],alignSelf:"flex-start"}}><Scissors size={16} color={colors.brand}/></View><View style={{flex:1,gap:4}}><Label style={{fontWeight:"500"}}>{profession||t("Worker")}</Label><Muted style={{fontSize:12}}>{branches.length?t(branches.length===1?"{{count}} branch":"{{count}} branches",{count:branches.length}):t("Pick at least one branch")}</Muted></View></View></Card>:null}
          {staff && permits(org, ["VIEW_ROLES"]) && selectedRole ? (
            <MemberPermissions
              memberId={person.id}
              controlled={{
                roleId,
                rolePermissions: selectedRole.permissions,
                roleIsOwner: selectedRole.name === "ORG_OWNER",
                onDraftChange: setPermissionDraft,
                resetKey: permissionReset,
                disabled: action.isPending,
              }}
            />
          ) : null}
          <Card>
            <Heading>{t("Actions")}</Heading>
            {staff && person.latest_invite &&
              person.invite_status !== "ACCEPTED" &&
              teamShortcutAllowed(org, actor?.id, kind, person, "resend") && (
                <>
                  <Muted>
                    {t("Last sent")}:{" "}
                    {new Date(
                      person.latest_invite.last_sent_at,
                    ).toLocaleString()}
                  </Muted>
                  {person.latest_invite.decline_reason && (
                    <Muted>{person.latest_invite.decline_reason}</Muted>
                  )}
                  <Button
                    variant="outline"
                    label={t(
                      person.invite_status === "DECLINED"
                        ? "Invite again"
                        : "Resend invite",
                    )}
                    disabled={dirty || action.isPending}
                    onPress={() => open("resend")}
                  />
                </>
              )}
            {editable && person.invite_status === "ACCEPTED" && (
              <Button
                variant="outline"
                label={t(person.is_active ? "Deactivate" : "Activate")}
                disabled={dirty || action.isPending}
                onPress={() => open("toggle")}
              />
            )}
            {!ownStaff && permits(org, ["DELETE_WORKER"]) && (
              <Button
                variant="danger"
                label={t(staff ? "Remove staff" : "Remove worker")}
                disabled={dirty || action.isPending}
                onPress={() => open("remove")}
              />
            )}
            {dirty && (
              <Muted>
                {t("Save or discard profile changes before another action.")}
              </Muted>
            )}
          </Card>
        </View>
      </View>
      )}
      </TabPanel>
      <SheetPresence>{confirm && (
        <Sheet
          title={t(
            confirm === "save"
              ? "Review changes"
              : confirm === "remove"
                ? "Remove access"
                : confirm === "resend"
                  ? "Send invitation"
                  : person.is_active
                    ? "Deactivate"
                    : "Activate",
          )}
          busy={action.isPending}
          onClose={() => setConfirm(null)}
        >
          <Label>
            {person.user.first_name} {person.user.last_name}
          </Label>
          {confirm === "save" ? (
            <>
              {staff && (
                <Label>
                  {t("Role")}:{" "}
                  {t(humanizeRole(selectedRole?.name ?? person.role.name))}
                </Label>
              )}
              <Label>
                {t("Assigned branches")}:{" "}
                {branches.map((b) => b.label).join(", ") || t("All branches")}
              </Label>
              {roleChanging && (
                <CheckField
                  label={t(
                    "I understand that the selected role and permission exceptions will replace the current access.",
                  )}
                  value={ack}
                  onChange={setAck}
                  disabled={action.isPending}
                />
              )}
            </>
          ) : (
            <Muted>
              {t(
                confirm === "remove"
                  ? "Their historical records are preserved."
                  : confirm === "resend"
                    ? "An invitation email will be sent to this person."
                    : "Confirm the status change for this team member.",
              )}
            </Muted>
          )}
          {confirm !== "resend" && (
            <Field
              label={t(
                confirm === "save" && staff
                  ? "Reason for change"
                  : "Reason (optional)",
              )}
              value={reason}
              onChangeText={setReason}
              multiline
              maxLength={500}
              editable={!action.isPending}
            />
          )}
          {uncertain ? (
            <Muted>
              {t(
                "The result is uncertain. Close this form and refresh the record before trying again.",
              )}
            </Muted>
          ) : null}
          {action.error && (
            <Label accessibilityRole="alert">
              {errorText(action.error, t("Unable to save. Try again."))}
            </Label>
          )}
          <Button
            label={t("Cancel")}
            variant="outline"
            disabled={action.isPending}
            onPress={() => { if (!flight.current) setConfirm(null); }}
          />
          <Button
            label={t(confirm === "remove" ? (staff ? "Remove staff" : "Remove worker") : confirm === "toggle" ? (person.is_active ? "Deactivate" : "Activate") : "Confirm")}
            loading={action.isPending}
            disabled={
              uncertain ||
              (confirm === "save" &&
                staff &&
                (reason.trim().length < 3 || (roleChanging && !ack)))
            }
            variant={confirm === "remove" || (confirm === "toggle" && person.is_active) ? "danger" : "primary"}
            onPress={() => {
              if (flight.current || uncertain) return;
              flight.current = true;
              writeStarted.current = false;
              action.mutate();
            }}
          />
        </Sheet>
      )}</SheetPresence>
    </>
  );
}
