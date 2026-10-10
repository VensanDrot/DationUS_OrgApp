import { View, Pressable } from "react-native";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import { Tabs } from "./PageElements";
import { AssignmentSettings } from "./AssignmentSettings";
import { AssignmentPaymentFields } from "./AssignmentPaymentFields";
import { AssignmentEditor } from "./ServiceTools";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, Label, Muted, Button } from "./ui";
import { Choice, type ChoiceItem } from "./Choice";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { useOrganization, permits } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import type { ServiceDetail } from "../types/service.types";
import type { Paginated } from "../types/pagination.types";
export function ServiceAssignments({
  service,
  reload,
  branchId,
}: {
  service: ServiceDetail;
  branchId?: string;
  reload: () => Promise<unknown>;
}) {
  const [section, setSection] = useState("branch"),
    [expanded, setExpanded] = useState<string | null>(branchId ?? null),
    [workerExpanded, setWorkerExpanded] = useState<string | null>(null);
  const { colors } = useTheme();
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const [branch, setBranch] = useState<ChoiceItem | null>(null),
    [confirmed, setConfirmed] = useState(false),
    [scope, setScope] = useState(branchId ?? ""),
    [worker, setWorker] = useState<ChoiceItem | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [blocked, setBlocked] = useState(false);
  const branches = (service.branch_services ?? []).filter(
      (b) => !branchId || b.branch_id === branchId,
    ),
    workers = (service.service_workers ?? []).filter(
      (w) => !branchId || !w.branch_id || w.branch_id === branchId,
    );
  const flight = useRef(false);
  const allowed = () =>
    useSession.getState().user?.id === user.id &&
    useOrganization.getState().organization?.id === org.id &&
    useOrganization.getState().mode === "management" &&
    permits(useOrganization.getState().organization!, ["UPDATE_SERVICE"]);
  const active = branches.filter(
    (b) =>
      b.is_active &&
      b.branch.is_active &&
      (org.branch_scope === null || org.branch_scope.includes(b.branch_id)),
  );
  const currentScope = active.some((b) => b.branch_id === scope) ? scope : "";
  const canEdit = permits(org, ["UPDATE_SERVICE"]);
  useUnsavedChanges(
    branch || worker ? JSON.stringify({ branch, worker, scope }) : null,
    busy,
  );
  async function add(kind: "branches" | "workers") {
    if (flight.current || busy || blocked || !canEdit || !allowed()) return;
    if (
      kind === "branches"
        ? !branch || !confirmed || !permits(org, ["VIEW_BRANCHES"])
        : !worker || !currentScope || !permits(org, ["VIEW_WORKERS"])
    )
      return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await api.post(
        `/orgs/${org.id}/services/${service.id}/${kind}`,
        kind === "branches"
          ? { branch_id: branch!.id, confirmation: true, is_active: true }
          : { branch_id: currentScope, worker_id: worker!.id, is_active: true },
      );
      if (!allowed()) return;
      if (kind === "branches") {
        setBranch(null);
        setConfirmed(false);
      } else setWorker(null);
      await reload();
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
    } catch (e) {
      setError(errorText(e, t("Unable to save. Try again.")));
      setBlocked(true);
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      {branchId ? (
        <Tabs
          value={section}
          onChange={(next) => requestLeave(() => setSection(next))}
          items={[
            { value: "branch", label: t("Branch settings") },
            { value: "workers", label: t("Workers") },
          ]}
        />
      ) : null}
      {!branchId || section === "branch" ? (
        <Card>
          <Label>{t("Branch assignments")}</Label>
          {branches.length ? (
            branches.map((b) => (
              <Card key={b.id}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={b.branch.name}
                  accessibilityState={{ expanded: expanded === b.branch_id }}
                  onPress={() =>
                    requestLeave(() =>
                      setExpanded(
                        expanded === b.branch_id ? null : b.branch_id,
                      ),
                    )
                  }
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <Label style={{ flex: 1 }}>
                    {b.branch.name} ·{" "}
                    {t(
                      b.is_active && b.branch.is_active ? "Active" : "Inactive",
                    )}
                  </Label>
                  {expanded === b.branch_id ? (
                    <ChevronDown size={18} color={colors["text-muted"]} />
                  ) : (
                    <ChevronRight size={18} color={colors["text-muted"]} />
                  )}
                </Pressable>
                {expanded === b.branch_id ? (
                  <View style={{ gap: 20 }}>
                    <AssignmentSettings service={service} branch={b} />
                    <AssignmentEditor
                      lifecycleOnly
                      serviceId={service.id}
                      branch={b}
                    />
                    <AssignmentPaymentFields
                      service={service}
                      branchId={b.branch_id}
                    />
                  </View>
                ) : null}
              </Card>
            ))
          ) : (
            <Muted>{t("No branches assigned.")}</Muted>
          )}
          {!branchId && canEdit && permits(org, ["VIEW_BRANCHES"]) ? (
            <>
              <Choice
                label={t("Choose branch")}
                value={branch}
                disabled={busy || blocked}
                queryKey={[
                  "org",
                  org.id,
                  user.id,
                  "service-branch-choices",
                  service.id,
                  branches.map((b) => b.branch_id).join(","),
                ]}
                onChange={(v) => {
                  setBranch(v);
                  setConfirmed(false);
                }}
                load={async (search, page) => {
                  const { data } = await api.get<
                    Paginated<{ id: string; name: string }>
                  >(`/orgs/${org.id}/branches`, {
                    params: { search, page, pageSize: 25, is_active: "true" },
                  });
                  return {
                    items: data.items
                      .filter(
                        (b) => !branches.some((a) => a.branch_id === b.id),
                      )
                      .map((b) => ({ id: b.id, label: b.name })),
                    has_more: data.has_more,
                  };
                }}
              />
              <CheckField
                label={t(
                  "I confirm this service should be available at the selected branch.",
                )}
                value={confirmed}
                disabled={busy || blocked || !branch}
                onChange={setConfirmed}
              />
              <Button
                variant="outline"
                label={t("Assign branch")}
                loading={busy}
                disabled={blocked || !branch || !confirmed}
                onPress={() => void add("branches")}
              />
            </>
          ) : null}
        </Card>
      ) : null}
      {!branchId || section === "workers" ? (
        <Card>
          <Label>{t("Worker assignments")}</Label>
          {workers.length ? (
            workers.map((w) => (
              <Card key={w.id}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${w.worker.user.first_name} ${w.worker.user.last_name}`}
                  accessibilityState={{ expanded: workerExpanded === w.id }}
                  onPress={() =>
                    requestLeave(() =>
                      setWorkerExpanded(workerExpanded === w.id ? null : w.id),
                    )
                  }
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  <Label style={{ flex: 1 }}>
                    {w.worker.user.first_name} {w.worker.user.last_name} ·{" "}
                    {w.branch?.name ?? t("All branches")} ·{" "}
                    {t(
                      w.is_active && w.worker.is_active ? "Active" : "Inactive",
                    )}
                  </Label>
                  {workerExpanded === w.id ? (
                    <ChevronDown size={18} color={colors["text-muted"]} />
                  ) : (
                    <ChevronRight size={18} color={colors["text-muted"]} />
                  )}
                </Pressable>
                {workerExpanded === w.id ? (
                  <View style={{ gap: 20 }}>
                    <AssignmentSettings service={service} worker={w} />
                    <AssignmentEditor
                      lifecycleOnly
                      serviceId={service.id}
                      worker={w}
                    />
                    {w.branch_id ? (
                      <AssignmentPaymentFields
                        service={service}
                        branchId={w.branch_id}
                        workerId={w.worker_id}
                      />
                    ) : null}
                  </View>
                ) : null}
              </Card>
            ))
          ) : (
            <Muted>{t("No workers assigned.")}</Muted>
          )}
          {canEdit && permits(org, ["VIEW_WORKERS"]) && active.length ? (
            <>
              <OptionPicker
                label={t("Branch")}
                value={currentScope}
                disabled={busy || blocked}
                options={[
                  { value: "", label: t("Choose branch") },
                  ...active.map((b) => ({
                    value: b.branch_id,
                    label: b.branch.name,
                  })),
                ]}
                onChange={(v) => {
                  setScope(v);
                  setWorker(null);
                }}
              />
              <Choice
                label={t("Choose worker")}
                value={worker}
                disabled={busy || blocked || !currentScope}
                queryKey={[
                  "org",
                  org.id,
                  user.id,
                  "service-worker-choices",
                  service.id,
                  currentScope,
                  workers.map((w) => w.id).join(","),
                ]}
                onChange={setWorker}
                load={async (search, page) => {
                  const { data } = await api.get<
                    Paginated<{
                      id: string;
                      user: { first_name: string; last_name: string };
                      branches: { id: string }[];
                    }>
                  >(`/orgs/${org.id}/workers`, {
                    params: { search, page, pageSize: 25, status: "active" },
                  });
                  return {
                    items: data.items
                      .filter(
                        (w) =>
                          w.branches.some((b) => b.id === currentScope) &&
                          !workers.some(
                            (a) =>
                              a.worker_id === w.id &&
                              (a.branch_id === null ||
                                a.branch_id === currentScope),
                          ),
                      )
                      .map((w) => ({
                        id: w.id,
                        label: [w.user.first_name, w.user.last_name].join(" "),
                      })),
                    has_more: data.has_more,
                  };
                }}
              />
              <Button
                variant="outline"
                label={t("Assign worker")}
                loading={busy}
                disabled={blocked || !worker || !currentScope}
                onPress={() => void add("workers")}
              />
            </>
          ) : null}
          {!active.length ? (
            <Muted>{t("Assign an active branch before adding workers.")}</Muted>
          ) : null}
        </Card>
      ) : null}
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      {blocked ? (
        <Button
          label={t("Refresh assignments before continuing")}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            try {
              await reload();
              setBranch(null);
              setWorker(null);
              setConfirmed(false);
              setBlocked(false);
              setError("");
            } catch (e) {
              setError(errorText(e, t("Unable to load. Try again.")));
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : null}
    </>
  );
}
