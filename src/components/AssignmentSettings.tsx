import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { Button, Label, Muted } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { PaymentPolicyFields } from "./PaymentPolicyFields";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useOrganization, permits } from "../lib/organizations";
import { api, useSession } from "../lib/session";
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
  branch,
  worker,
}: {
  service: ServiceDetail;
  branch?: BranchAttachment;
  worker?: WorkerAttachment;
}) {
  const t = useT(),
    { width } = useWindowDimensions(),
    action = useWorkspaceAction(["UPDATE_SERVICE"]),
    record = (branch ?? worker)!;
  const [initial, setInitial] = useState(() => assignmentDraft(record)),
    [draft, setDraft] = useState(initial);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const scope = record.branch_id;
  const allowed =
    action.allowed &&
    (action.org.branch_scope === null ||
      (!!scope && action.org.branch_scope.includes(scope)));
  const locked = !allowed || action.busy || action.uncertain;
  useUnsavedChanges(dirty ? JSON.stringify(draft) : null, action.busy);
  const fields = [
    [
      "duration_override_minutes",
      "Duration (minutes)",
      service.duration_minutes,
    ],
    [
      "buffer_before_override_minutes",
      "Prep before (minutes)",
      service.buffer_before_minutes,
    ],
    [
      "buffer_after_override_minutes",
      "Cleanup after (minutes)",
      service.buffer_after_minutes,
    ],
    [
      "daily_limit_override",
      "Daily limit",
      service.daily_limit_per_worker ?? t("Unlimited"),
    ],
    [
      "no_show_fee_override",
      "No-show fee",
      service.no_show_fee ?? t("Use service policy"),
    ],
  ] as const;
  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <Label>
          {t(worker ? "Worker settings" : "Defaults for this branch")}
        </Label>
        <Muted>
          {t("Only enter values that should differ from the service defaults.")}
        </Muted>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {fields.map(([key, label, fallback]) => (
          <View
            key={key}
            style={{ width: width >= 900 ? "47%" : "100%", flexGrow: 1 }}
          >
            <Field
              label={t(label)}
              placeholder={String(fallback)}
              value={draft[key]}
              keyboardType="decimal-pad"
              editable={!locked}
              onChangeText={(v) => setDraft((old) => ({ ...old, [key]: v }))}
            />
          </View>
        ))}
      </View>
      {worker ? (
        <OptionPicker
          label={t("Skill level")}
          value={draft.skill_level ?? ""}
          disabled={locked}
          onChange={(v) => setDraft((old) => ({ ...old, skill_level: v }))}
          options={[
            ["", "Not specified"],
            ["JUNIOR", "Junior"],
            ["SENIOR", "Senior"],
            ["MASTER", "Master"],
          ].map(([value, label]) => ({ value, label: t(label) }))}
        />
      ) : (
        <PaymentPolicyFields
          label={t("Payment rule at this branch")}
          value={draft.customer_payment_policy_override}
          onChange={(policy) =>
            setDraft((old) => ({
              ...old,
              customer_payment_policy_override: policy,
            }))
          }
          disabled={locked}
        />
      )}
      <ActionFeedback action={action} />
      {allowed ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button
            label={t(worker ? "Save worker settings" : "Save branch settings")}
            loading={action.busy}
            disabled={locked || !dirty}
            onPress={() =>
              void action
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
                    )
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
      ) : null}
    </View>
  );
}
