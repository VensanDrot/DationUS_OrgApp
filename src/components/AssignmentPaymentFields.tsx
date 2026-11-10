import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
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
  readOnly = false,
  branchId,
  workerId,
}: {
  service: ServiceDetail;
  readOnly?: boolean;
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
        disabled={readOnly || !allowed}
      />
      {!workerId ? <Muted>{t("This price applies to every worker here unless a worker has a specific price.")}</Muted> : null}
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
  const [panelWidth, setPanelWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const horizontal = panelWidth >= 560 * Math.max(1, fontScale);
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
  const cents = parseUsd(price),
    locked = disabled || action.busy || action.uncertain;
  useUnsavedChanges(price || null, action.busy);
  return (
    <View style={{ gap: 12 }} onLayout={event => setPanelWidth(event.nativeEvent.layout.width)}>
      <View style={{ flexDirection: horizontal ? "row" : "column", alignItems: horizontal ? "flex-end" : "stretch", gap: 12 }}>
      <View style={{ flex: horizontal ? 1 : undefined, minWidth: 0 }}>
      <Field
        label={t(workerId ? "Worker price (base {{price}})" : "Price at this branch (service default {{price}})", { price: new Intl.NumberFormat(undefined, { style: "currency", currency: service.base_currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(service.base_price_cents / 100) })}
        value={price}
        placeholder={t(workerId ? "Blank = use branch/base price" : "Enter only to set a branch price")}
        keyboardType="decimal-pad"
        editable={!locked}
        onChangeText={setPrice}
      />
      </View>
      {!disabled ? (
        <Button
          variant="outline"
          label={t(workerId ? "Set worker price" : "Apply branch price")}
          disabled={
            locked ||
            q.isPending ||
            !!q.error ||
            cents === null ||
            cents > 2147483647
          }
          loading={action.busy}
          onPress={() =>
            !locked && void action
              .run(async () => {
                const rows = (
                  await api.get<ServicePriceRow[]>(
                    `/orgs/${action.org.id}/services/${service.id}/prices`,
                  ).catch(error => {
                    // No price change has been sent; allow retrying this read.
                    throw new LocalValidationError(errorText(error, t("Unable to load. Try again.")));
                  })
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
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      <ActionFeedback action={action} />
    </View>
  );
}
