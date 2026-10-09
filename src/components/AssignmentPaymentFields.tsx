import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNow } from "../hooks/useNow";
import { activeAssignmentPrice } from "../lib/assignmentPrice";
import { useT } from "../lib/i18n";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { permits, useOrganization } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { parseUsd } from "../lib/money";
import { LocalValidationError } from "../lib/validationError";
import type { ServiceDetail, ServicePriceRow } from "../types/service.types";
import { Button, Muted } from "./ui";
import { Field } from "./Field";
import { ErrorState } from "./PageElements";
import { ActionFeedback } from "./ActionFeedback";

export function AssignmentPaymentFields({
  service,
  branchId,
  workerId,
}: {
  service: ServiceDetail;
  branchId: string;
  workerId?: string;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!;
  const allowed =
    permits(org, ["UPDATE_SERVICE"]) &&
    (org.branch_scope === null || org.branch_scope.includes(branchId));
  return (
    <View style={{ gap: 20 }}>
      <InlinePrice
        key={`${service.id}:${branchId}:${workerId ?? ""}`}
        service={service}
        branchId={branchId}
        workerId={workerId}
        disabled={!allowed}
      />
      <Muted>{t("Existing bookings keep their original price.")}</Muted>
    </View>
  );
}
function assertAccess(userId: string, orgId: string, branchId: string) {
  const state = useOrganization.getState(),
    org = state.organization;
  if (
    useSession.getState().user?.id !== userId ||
    state.mode !== "management" ||
    org?.id !== orgId ||
    !permits(org, ["UPDATE_SERVICE"]) ||
    (org.branch_scope !== null && !org.branch_scope.includes(branchId))
  )
    throw new LocalValidationError("Access denied");
}
function InlinePrice({
  service,
  branchId,
  workerId,
  disabled,
}: {
  service: ServiceDetail;
  branchId: string;
  workerId?: string;
  disabled: boolean;
}) {
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_SERVICE"]),
    [price, setPrice] = useState("");
  const q = useQuery({
    queryKey: ["org", action.org.id, "price-history", service.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<ServicePriceRow[]>(
          `/orgs/${action.org.id}/services/${service.id}/prices`,
          { signal },
        )
      ).data,
  });
  const now = useNow();
  const current = activeAssignmentPrice(q.data ?? [], branchId, workerId, now);
  const inherited = workerId
    ? activeAssignmentPrice(q.data ?? [], branchId, undefined, now)
    : undefined;
  const cents = parseUsd(price),
    locked = disabled || action.busy || action.uncertain;
  useUnsavedChanges(price || null, action.busy);
  return (
    <View style={{ gap: 12 }}>
      <Field
        label={t(workerId ? "Worker price (USD)" : "Branch price (USD)")}
        value={price}
        placeholder={(
          (current?.price_cents ??
            inherited?.price_cents ??
            service.base_price_cents) / 100
        ).toFixed(2)}
        keyboardType="decimal-pad"
        editable={!locked}
        onChangeText={setPrice}
      />
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      <ActionFeedback action={action} />
      {!disabled ? (
        <Button
          label={t(workerId ? "Apply worker price" : "Apply branch price")}
          disabled={
            locked ||
            q.isPending ||
            !!q.error ||
            cents === null ||
            cents > 2147483647
          }
          loading={action.busy}
          onPress={() =>
            void action
              .run(async () => {
                const rows = (
                  await api.get<ServicePriceRow[]>(
                    `/orgs/${action.org.id}/services/${service.id}/prices`,
                  )
                ).data;
                const latest = activeAssignmentPrice(
                  rows,
                  branchId,
                  workerId,
                  Date.now(),
                );
                if (latest?.id !== current?.id)
                  throw new LocalValidationError(
                    t("This service changed. Reopen it before saving."),
                  );
                assertAccess(action.user.id, action.org.id, branchId);
                return api.post(
                  `/orgs/${action.org.id}/services/${service.id}/prices`,
                  {
                    branch_id: branchId,
                    worker_id: workerId ?? null,
                    price_cents: cents,
                    currency: service.base_currency,
                    reason: workerId
                      ? "Worker price updated from service settings"
                      : "Branch price updated from service settings",
                  },
                );
              })
              .then((r) => {
                if (r) setPrice("");
              })
          }
        />
      ) : null}
    </View>
  );
}
