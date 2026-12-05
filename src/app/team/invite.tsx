import { inviteDelivery } from "../../lib/team/inviteDelivery";
import { View, useWindowDimensions } from "react-native";
import { ResponsiveFields } from "../../components/ResponsiveFields";
import { PageBackLink } from "../../components/PageBackLink";
import { useRef, useState } from "react";
import { router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Button, Label, Muted } from "../../components/ui";
import { PageHeader, ErrorState } from "../../components/PageElements";
import {
  SettingsCard as Card,
  SettingsCardTitle as Heading,
} from "../../components/SettingsCard";
import { Field } from "../../components/Field";
import { ToggleField } from "../../components/ToggleField";
import { OptionPicker } from "../../components/WorkflowControls";
import {
  BranchSelection,
  type BranchChoice,
} from "../../components/team/BranchSelection";
import { useOrganization, permits } from "../../lib/organizations";
import { api, errorText, useSession } from "../../lib/session";
import { useT } from "../../lib/i18n";
import { useTheme } from "../../design/theme";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import {
  assignableRoles,
  humanizeRole,
  needsBranch,
} from "../../lib/team/model";
import type { OrgRole } from "../../types/permissions.types";
import type { InviteTeamMemberPayload } from "../../types/team.types";
export default function Invite() {
  const org = useOrganization((s) => s.organization);
  const actorId = useSession(s => s.user?.id);
  return (
    <OrganizationGate permissions={["INVITE_WORKER", "VIEW_WORKERS"]}>
      {org && <Content key={JSON.stringify([org.id, actorId, org.branch_scope && [...org.branch_scope].sort()])} />}
    </OrganizationGate>
  );
}
function Content() {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    cache = useQueryClient();
  const canStaff = permits(org, ["ASSIGN_ROLE"]),
    canBranches = permits(org, ["VIEW_BRANCHES"]);
  const [email, setEmail] = useState(""),
    [first, setFirst] = useState(""),
    [last, setLast] = useState(""),
    [message, setMessage] = useState(""),
    [asStaff, setAsStaff] = useState(false),
    [asWorker, setAsWorker] = useState(false),
    [role, setRole] = useState(""),
    [profession, setProfession] = useState(""),
    [staffBranches, setStaffBranches] = useState<BranchChoice[]>([]),
    [workerBranches, setWorkerBranches] = useState<BranchChoice[]>([]),
    [error, setError] = useState("");
  const roles = useQuery({
    queryKey: ["org", org.id, "active-roles"],
    queryFn: async () =>
      (await api.get<OrgRole[]>(`/orgs/${org.id}/roles`)).data,
    enabled: canStaff,
  });
  const available = assignableRoles(roles.data ?? [], org),
    selected = available.find((r) => r.id === role);
  const branchAccessMissing = !canBranches && (asWorker ||
    (asStaff && (staffBranches.length > 0 || needsBranch(selected?.name, org.branch_scope))));
  const submitting = useRef(false);
  const save = useMutation({
    mutationFn: (body: InviteTeamMemberPayload) =>
      inviteDelivery(api.post(`/orgs/${org.id}/team/invite`, body)),
    onSettled: () => { submitting.current = false; },
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
    },
  });
  const fingerprint = JSON.stringify([
    email,
    first,
    last,
    message,
    asStaff,
    asWorker,
    role,
    profession,
    staffBranches,
    workerBranches,
  ]);
  const initial = JSON.stringify([
    "",
    "",
    "",
    "",
    false,
    false,
    "",
    "",
    [],
    [],
  ]);
  useUnsavedChanges(
    !save.isSuccess && fingerprint !== initial ? fingerprint : null,
    save.isPending,
  );

  const submit = () => {
    if (submitting.current || save.isPending || save.isSuccess || branchAccessMissing || (asStaff && (!canStaff || roles.isPending || roles.error))) return;
    setError("");
    if (!email.trim() || !first.trim() || !last.trim()) {
      setError("Email, first name, and last name are required.");
      return;
    }
    if (!asStaff && !asWorker) {
      setError("Choose at least one of Staff or Worker.");
      return;
    }
    if (asStaff && !selected) {
      setError("Pick a staff role.");
      return;
    }
    if (
      asStaff &&
      needsBranch(selected?.name, org.branch_scope) &&
      !staffBranches.length
    ) {
      setError("This staff role needs at least one branch.");
      return;
    }
    if (asWorker && !workerBranches.length) {
      setError("A worker needs at least one branch.");
      return;
    }
    submitting.current = true;
    save.mutate({
      email: email.trim(),
      first_name: first.trim(),
      last_name: last.trim(),
      message: message.trim() || null,
      as_staff: asStaff,
      role_id: asStaff ? role : undefined,
      staff_branch_ids: asStaff ? staffBranches.map((b) => b.id) : [],
      as_worker: asWorker,
      profession: asWorker ? profession.trim() || null : null,
      worker_branch_ids: asWorker ? workerBranches.map((b) => b.id) : [],
    });
  };
  if (save.isSuccess)
    return (
      <Screen>
        <PageHeader
          title={save.data === "saved" ? t("Invitation saved") : t("Invitation sent")}
          description={save.data === "saved" ? t("The invitation was saved, but email delivery could not be confirmed. Use Resend invite to try again.") : t("An invitation was emailed to {{email}}.", {
            email: email.trim(),
          })}
        />
        <Button
          label={t("Back to team")}
          onPress={() => router.replace("/team")}
        />
      </Screen>
    );
  return (
    <Screen maxWidth={1280}>
      <PageBackLink href="/team" label="Back to team" />
      <PageHeader
        title={t("Invite person")}
        description={t(
          "Invite staff (admin access) and workers (booking-facing) — or both.",
        )}
      />
      <View
        style={{ flexDirection: width >= 1280 ? "row" : "column", gap: 24 }}
      >
        <View style={{ flex: 3, minWidth: 0, gap: 20 }}>
          <Card><Heading>{t("Choose access")}</Heading><Muted>{t("Select staff access, booking access, or both. Nothing is selected by default.")}</Muted>
            <ToggleField
              label={t("Staff — administration access")}
              value={asStaff}
              disabled={(!canStaff && !asStaff) || save.isPending}
              onChange={setAsStaff}
            />
            <ToggleField
              label={t("Worker — accepts bookings")}
              value={asWorker}
              onChange={setAsWorker}
              disabled={save.isPending}
            />
          </Card>
          <Card>
            <Heading>{t("Identity")}</Heading>
            <Field
              label={t("Email address")}
              keyboardType="email-address"
              autoCapitalize="none"
              maxLength={255}
              value={email}
              editable={!save.isPending}
              onChangeText={setEmail}
            />
            <ResponsiveFields>
              <Field
                label={t("First name")}
                maxLength={100}
                value={first}
                editable={!save.isPending}
                onChangeText={setFirst}
              />
              <Field
                label={t("Last name")}
                maxLength={100}
                value={last}
                editable={!save.isPending}
                onChangeText={setLast}
              />
            </ResponsiveFields>
          </Card>
          <Card>
            <Heading>{t("Staff (admin access)")}</Heading>
            <Muted>
              {t("Give this person a login and admin dashboard access.")}
            </Muted>

            {!canStaff && (
              <Muted>
                {t("Assign role permission is required when inviting staff.")}
              </Muted>
            )}
            {asStaff && (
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
                    disabled={save.isPending || roles.isPending}
                    value={role}
                    onChange={id => { setRole(id); if (available.find(role => role.id === id)?.name === "ORG_OWNER") setStaffBranches([]); }}
                    options={available.map((r) => ({
                      value: r.id,
                      label: t(humanizeRole(r.name)),
                    }))}
                  />
                )}
                {selected?.name !== "ORG_OWNER" && <>
                <Label>
                  {t(
                    needsBranch(selected?.name, org.branch_scope)
                      ? "Assigned branches (required)"
                      : "Assigned branches (optional — empty means all branches)",
                  )}
                </Label>
                {canBranches ? (
                  <BranchSelection
                    orgId={org.id}
                    primaryFirst={false}
                    value={staffBranches}
                    onChange={setStaffBranches}
                    disabled={save.isPending}
                  />
                ) : (
                  <Muted>
                    {t(
                      "View branches permission is required to change branch assignments.",
                    )}
                  </Muted>
                )}</>}
              </>
            )}
          </Card>
          <Card>
            <Heading>{t("Worker (booking-facing)")}</Heading>
            <Muted>
              {t(
                "Show them on the public booking page so customers can book with them.",
              )}
            </Muted>

            {asWorker && (
              <>
                <Field
                  label={t("Profession")}
                  maxLength={255}
                  value={profession}
                  onChangeText={setProfession}
                  editable={!save.isPending}
                />
                <Label>{t("Assigned branches (required)")}</Label>
                {canBranches ? (
                  <BranchSelection
                    orgId={org.id}
                    primaryFirst
                    value={workerBranches}
                    onChange={setWorkerBranches}
                    disabled={save.isPending}
                  />
                ) : (
                  <Muted>
                    {t(
                      "View branches permission is required to change branch assignments.",
                    )}
                  </Muted>
                )}
              </>
            )}
          </Card>
          <Card>
            <Heading>{t("Personal note")}</Heading>
            <Muted>
              {t("Optional message included in the invitation email.")}
            </Muted>
            <Field
              label={t("Message (optional)")}
              multiline
              maxLength={500}
              value={message}
              editable={!save.isPending}
              onChangeText={setMessage}
            />
          </Card>
        </View>
        <View style={{ flex: 2, minWidth: 0, gap: 20 }}>
          <Card>
            <Heading>{t("Summary")}</Heading>
            <Label>
              {t("Staff")}:{" "}
              {asStaff
                ? t(
                    selected?.name
                      ? humanizeRole(selected.name)
                      : "Pick a role",
                  )
                : t("Inactive")}
            </Label>
            {asStaff && staffBranches.length ? (
              <Muted>{staffBranches.map((b) => b.label).join(", ")}</Muted>
            ) : null}
            <Label>
              {t("Worker")}:{" "}
              {asWorker ? profession || t("No profession") : t("Inactive")}
            </Label>
            {asWorker && workerBranches.length ? (
              <Muted>{workerBranches.map((b) => b.label).join(", ")}</Muted>
            ) : null}
          </Card>
          <Card>
            <Heading>{t("What happens next")}</Heading>
            <Muted>
              {t(
                "They receive an email invitation. Access starts after they accept.",
              )}
            </Muted>
            <Label>{email.trim()}</Label>
            {error || save.error ? (
              <Label accessibilityRole="alert" style={{ color: colors.danger }}>
                {error
                  ? t(error)
                  : errorText(
                      save.error,
                      t("Invitation wasn’t sent. Try again."),
                    )}
              </Label>
            ) : null}
            <Button
              label={t("Send invitation")}
              loading={save.isPending}
              disabled={(!asStaff && !asWorker) || branchAccessMissing || save.isPending || (asStaff && (!canStaff || roles.isPending || !!roles.error))}
              onPress={submit}
            />
          </Card>
        </View>
      </View>
    </Screen>
  );
}
