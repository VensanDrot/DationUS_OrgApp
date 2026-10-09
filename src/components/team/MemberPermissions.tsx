import { SheetPresence } from "../SheetPresence";
import { LoadingState } from "../LoadingState";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  SettingsCard as Card,
  SettingsCardTitle as Heading,
} from "../SettingsCard";
import { Label, Muted, Button } from "../ui";
import { ToggleField } from "../ToggleField";
import { Field } from "../Field";
import { OptionPicker } from "../WorkflowControls";
import { ErrorState } from "../PageElements";
import { Sheet } from "../Sheet";
import { api, errorText, useSession } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { humanizeRole } from "../../lib/team/model";
import { refreshTeamAccess } from "../../lib/team/refreshAccess";
import type {
  MemberPermissionDetails,
  PermissionCatalog,
  PermissionEffect,
  OrgPermission,
} from "../../types/permissions.types";
export type PermissionDraft = {
  roleId: string;
  overrides: { permission: OrgPermission; effect: PermissionEffect }[];
  dirty: boolean;
  conflicts: boolean;
};
type ControlledPermissions = {
  roleId: string;
  rolePermissions: OrgPermission[];
  roleIsOwner: boolean;
  onDraftChange: (draft: PermissionDraft) => void;
  resetKey?: number;
  disabled?: boolean;
};
export function MemberPermissions({
  memberId,
  controlled,
}: {
  memberId: string;
  controlled?: ControlledPermissions;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT();
  const data = useQuery({
    queryKey: ["org", org.id, "member-permissions", memberId],
    queryFn: async () =>
      (
        await api.get<MemberPermissionDetails>(
          `/orgs/${org.id}/members/${memberId}/permissions`,
        )
      ).data,
    refetchOnWindowFocus: false,
  });
  const catalog = useQuery({
    queryKey: ["org", org.id, "permission-catalog"],
    queryFn: async () =>
      (await api.get<PermissionCatalog>(`/orgs/${org.id}/permissions`)).data,
  });
  if (!data.data || !catalog.data) {
    const error = data.error || catalog.error;
    return error ? (
      <ErrorState
        message={errorText(error, t("Unable to load. Try again."))}
        onRetry={() => {
          void data.refetch();
          void catalog.refetch();
        }}
      />
    ) : (
      <LoadingState />
    );
  }
  return (
    <Editor
      key={
        controlled
          ? `${memberId}:${controlled.roleId}:${controlled.resetKey ?? 0}`
          : data.dataUpdatedAt
      }
      data={data.data}
      catalog={catalog.data}
      controlled={controlled}
    />
  );
}
function Editor({
  data,
  catalog,
  controlled,
}: {
  data: MemberPermissionDetails;
  catalog: PermissionCatalog;
  controlled?: ControlledPermissions;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user),
    cache = useQueryClient();
  const [values, setValues] = useState<
      Partial<Record<OrgPermission, PermissionEffect>>
    >(
      controlled && controlled.roleId !== data.member.role.id
        ? {}
        : Object.fromEntries(
            data.overrides.map((o) => [o.permission, o.effect]),
          ),
    ),
    [search, setSearch] = useState(""),
    [review, setReview] = useState(false),
    [reason, setReason] = useState("");
  const signature = (v: typeof values) =>
    Object.entries(v)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([p, e]) => p + ":" + e)
      .join("|");
  const dirty =
    signature(values) !==
    signature(
      Object.fromEntries(data.overrides.map((o) => [o.permission, o.effect])),
    );
  const editable =
    permits(org, ["ASSIGN_ROLE"]) &&
    !(controlled?.roleIsOwner ?? data.member.role.name === "ORG_OWNER") &&
    !controlled?.disabled &&
    data.member.user.id !== user?.id;
  const save = useMutation({
    mutationFn: () =>
      api.put(`/orgs/${org.id}/members/${data.member.id}/permissions`, {
        overrides: Object.entries(values).map(([permission, effect]) => ({
          permission,
          effect,
        })),
        reason: reason.trim(),
        confirmed: true,
      }),
    onSuccess: async () => {
      setReview(false);
      await cache.invalidateQueries({ queryKey: ["org", org.id] });
      try {
        await refreshTeamAccess();
      } catch {
        /* Access is rechecked on workspace refresh. */
      }
    },
  });
  useUnsavedChanges(dirty ? signature(values) : null, save.isPending);
  const conflicts = Object.entries(values).flatMap(([p, e]) =>
    e === "ALLOW"
      ? (catalog.dependencies[p as OrgPermission] ?? [])
          .filter((dep) => values[dep] === "DENY")
          .map((dep) => `${t(humanizeRole(p))} → ${t(humanizeRole(dep))}`)
      : [],
  );
  const notify = controlled?.onDraftChange,
    roleId = controlled?.roleId;
  const draftSignature = signature(values),
    hasConflicts = conflicts.length > 0;
  useEffect(() => {
    if (notify && roleId)
      notify({
        roleId,
        overrides: draftSignature
          ? draftSignature.split("|").map((pair) => {
              const [permission, effect] = pair.split(":");
              return {
                permission: permission as OrgPermission,
                effect: effect as PermissionEffect,
              };
            })
          : [],
        dirty,
        conflicts: hasConflicts,
      });
  }, [notify, roleId, draftSignature, dirty, hasConflicts]);
  return (
    <Card>
      <Heading>{t("Individual permission exceptions")}</Heading>
      <Muted>
        {t(
          "Use the role by default. Change only the exceptions this person needs.",
        )}
      </Muted>
      <Field
        label={t("Search permissions")}
        value={search}
        onChangeText={setSearch}
      />
      {catalog.permissions
        .filter((p) =>
          t(humanizeRole(p)).toLowerCase().includes(search.toLowerCase()),
        )
        .map((p) =>
          controlled ? (
            <ToggleField
              key={p}
              label={t(humanizeRole(p))}
              value={
                values[p]
                  ? values[p] === "ALLOW"
                  : controlled.rolePermissions.includes(p)
              }
              disabled={!editable || !permits(org, [p])}
              onChange={(enabled) =>
                setValues((old) => {
                  const next = { ...old };
                  if (enabled === controlled.rolePermissions.includes(p))
                    delete next[p];
                  else next[p] = enabled ? "ALLOW" : "DENY";
                  return next;
                })
              }
            />
          ) : (
            <OptionPicker
              key={p}
              label={t(humanizeRole(p))}
              value={values[p] ?? "ROLE"}
              disabled={!editable || save.isPending || !permits(org, [p])}
              options={[
                {
                  value: "ROLE",
                  label: t(
                    data.role_permissions.includes(p)
                      ? "Use role: allowed"
                      : "Use role: denied",
                  ),
                },
                { value: "ALLOW", label: t("Allow") },
                { value: "DENY", label: t("Deny") },
              ]}
              onChange={(v) =>
                setValues((old) => {
                  const next = { ...old };
                  if (v === "ROLE") delete next[p];
                  else next[p] = v as PermissionEffect;
                  return next;
                })
              }
            />
          ),
        )}
      {conflicts.length > 0 && (
        <Label accessibilityRole="alert">
          {t("Allow the required permissions before saving:")}{" "}
          {conflicts.join("; ")}
        </Label>
      )}
      {editable && !controlled && (
        <Button
          label={t("Review changes")}
          disabled={!dirty || conflicts.length > 0}
          onPress={() => {
            setReason("");
            save.reset();
            setReview(true);
          }}
        />
      )}
      <SheetPresence>{review && (
        <Sheet
          title={t("Individual permission exceptions")}
          busy={save.isPending}
          onClose={() => setReview(false)}
        >
          <Muted>
            {t(
              "The server checks prerequisites and may add the required permissions. You can only change permissions you hold.",
            )}
          </Muted>
          {Object.entries(values).map(([p, e]) => (
            <Label key={p}>
              {t(humanizeRole(p))}: {t(e === "ALLOW" ? "Allow" : "Deny")}
            </Label>
          ))}
          {Object.keys(values).length === 0 && (
            <Label>{t("All permissions will follow the role.")}</Label>
          )}
          <Field
            label={t("Reason for change")}
            value={reason}
            onChangeText={setReason}
            maxLength={500}
            editable={!save.isPending}
          />
          {save.error && (
            <Label accessibilityRole="alert">
              {errorText(save.error, t("Unable to save. Try again."))}
            </Label>
          )}
          <Button
            label={t("Confirm and save")}
            disabled={reason.trim().length < 3}
            loading={save.isPending}
            onPress={() => save.mutate()}
          />
        </Sheet>
      )}</SheetPresence>
    </Card>
  );
}
