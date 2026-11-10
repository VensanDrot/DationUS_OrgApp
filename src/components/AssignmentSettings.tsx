import { useState, type ReactNode } from "react";
import { View, useWindowDimensions } from "react-native";
import { Button, Card, Label, Muted } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { PaymentPolicyFields } from "./PaymentPolicyFields";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useOrganization, permits } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { LocalValidationError } from "../lib/validationError";
import { assignmentDraft, assignmentPayload } from "../lib/assignmentForm";
import type {
  ServiceDetail,
  BranchAttachment,
  WorkerAttachment,
} from "../types/service.types";
export function AssignmentSettings({
  service,
  readOnly = false,
  branch,
  worker,
  children,
  onClose,
}: {
  service: ServiceDetail;
  readOnly?: boolean;
  branch?: BranchAttachment;
  worker?: WorkerAttachment;
  children?: ReactNode;
  onClose?: () => void;
}) {
  const t = useT(),
    { fontScale } = useWindowDimensions(),
    action = useWorkspaceAction(["UPDATE_SERVICE"]),
    record = (branch ?? worker)!;
  const [availableWidth, setAvailableWidth] = useState(0);
  const columns = availableWidth >= 1080 * Math.max(1, fontScale) ? (worker ? 6 : 5) : availableWidth >= 560 * Math.max(1, fontScale) ? 2 : 1;
  const [initial, setInitial] = useState(() => assignmentDraft(record)),
    [draft, setDraft] = useState(initial);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const scope = record.branch_id;
  const allowed =
    action.allowed &&
    (action.org.branch_scope === null ||
      (!!scope && action.org.branch_scope.includes(scope)));
  const locked = readOnly || !allowed || action.busy || action.uncertain;
  useUnsavedChanges(dirty ? JSON.stringify(draft) : null, action.busy);
  const fields = [
    [
      "duration_override_minutes",
      t(worker ? "Duration ({{value}}m)" : "Duration (default {{value}}m)", {value: service.duration_minutes}),
      service.duration_minutes,
    ],
    [
      "buffer_before_override_minutes",
      t(worker ? "Prep ({{value}}m)" : "Prep before (default {{value}}m)", {value: service.buffer_before_minutes}),
      service.buffer_before_minutes,
    ],
    [
      "buffer_after_override_minutes",
      t(worker ? "Cleanup ({{value}}m)" : "Cleanup after (default {{value}}m)", {value: service.buffer_after_minutes}),
      service.buffer_after_minutes,
    ],
    [
      "daily_limit_override",
      t(worker ? "Daily limit ({{value}})" : "Daily limit (default {{value}})", {value: service.daily_limit_per_worker ?? t("Unlimited")}),
      service.daily_limit_per_worker ?? t("Unlimited"),
    ],
    [
      "no_show_fee_override",
      worker ? t("No-show fee") : service.no_show_fee == null ? t("No-show fee (service uses broader policy)") : t("No-show fee (service {{value}})", {value: new Intl.NumberFormat(undefined, {style:"currency",currency:service.base_currency}).format(service.no_show_fee)}),
      t(worker ? "Use branch or service setting" : "Use service policy"),
    ],
  ] as const;
  const actions = (allowed ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {onClose ? <Button variant="outline" label={t("Close")} disabled={action.busy} onPress={onClose} /> : null}
          <Button
            label={t(worker ? "Save worker settings" : "Save branch settings")}
            loading={action.busy}
            disabled={locked || !dirty}
            onPress={() =>
              !locked && void action
                .run(async () => {
                  let body;
                  try {
                    body = assignmentPayload(draft, !!worker);
                  } catch (e) {
                    throw new LocalValidationError(t((e as Error).message));
                  }
                  const latest = (
                    await api.get<ServiceDetail>(
                      `/orgs/${action.org.id}/services/${service.id}`,
                    ).catch(error => {
                      // No save has been sent; a failed safety read is retryable.
                      throw new LocalValidationError(errorText(error, t("Unable to load. Try again.")));
                    })
                  ).data;
                  const fresh = worker
                    ? latest.service_workers.find((w) => w.id === worker.id)
                    : latest.branch_services.find((b) => b.id === branch!.id);
                  if (
                    !fresh ||
                    JSON.stringify(assignmentDraft(fresh)) !==
                      JSON.stringify(initial)
                  )
                    throw new LocalValidationError(
                      t("This service changed. Reopen it before saving."),
                    );
                  const state = useOrganization.getState(),
                    org = state.organization;
                  if (
                    useSession.getState().user?.id !== action.user.id ||
                    state.mode !== "management" ||
                    org?.id !== action.org.id ||
                    !permits(org, ["UPDATE_SERVICE"]) ||
                    (org.branch_scope !== null &&
                      (!scope || !org.branch_scope.includes(scope)))
                  )
                    throw new LocalValidationError(t("Access denied"));
                  await api.patch(
                    `/orgs/${org.id}/services/${service.id}/${worker ? `workers/${worker.worker_id}` : `branches/${branch!.branch_id}`}`,
                    body,
                    {
                      params: worker?.branch_id
                        ? { branch_id: worker.branch_id }
                        : undefined,
                    },
                  );
                  return true;
                })
                .then((ok) => {
                  if (ok) setInitial(draft);
                })
            }
          />
          <Button
            variant="secondary"
            label={t("Discard changes")}
            disabled={locked || !dirty}
            onPress={() => setDraft(initial)}
          />
        </View>
      ) : null);
  return (
    <View onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)} style={{ gap: 16 }}>
      {!worker ? <View style={{ gap: 4 }}>
        <Label>
          {t("Defaults for this branch")}
        </Label>
        <Muted>
          {t("Only enter values that should differ from the service defaults. Workers follow these values unless they have their own setting.")}
        </Muted>
        {actions}
      </View> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {fields.map(([key, label, fallback]) => (
          <View
            key={key}
            style={{ width: columns === 1 ? "100%" : (availableWidth - 12 * (columns - 1)) / columns, minWidth: 0 }}
          >
            <Field
              label={label}
              placeholder={String(fallback)}
              value={draft[key]}
              keyboardType="decimal-pad"
              editable={!locked}
              onChangeText={(v) => setDraft((old) => ({ ...old, [key]: v }))}
            />
          </View>
        ))}
      {worker ? (
        <View style={{ width: columns === 1 ? "100%" : (availableWidth - 12 * (columns - 1)) / columns, minWidth: 0 }}><OptionPicker
          label={t("Skill")}
          value={draft.skill_level ?? ""}
          disabled={locked}
          onChange={(v) => setDraft((old) => ({ ...old, skill_level: v }))}
          options={[
            ["", "Not specified"],
            ["JUNIOR", "Junior"],
            ["SENIOR", "Senior"],
            ["MASTER", "Master"],
          ].map(([value, label]) => ({ value, label: t(label) }))}
        /></View>
      ) : null}
      </View>
      {!worker ? (
        <Card style={{ padding: 16, borderRadius: 8 }}>
        <PaymentPolicyFields
          label={t("Payment rule at this branch")}
          inheritDescription={t("Turn this on only when this service should use a different payment rule here.")}
          value={draft.customer_payment_policy_override}
          onChange={(policy) =>
            setDraft((old) => ({
              ...old,
              customer_payment_policy_override: policy,
            }))
          }
          disabled={locked}
        />
        </Card>
      ) : null}
      {children}
      <ActionFeedback action={action} />
      {worker ? actions : null}
    </View>
  );
}
