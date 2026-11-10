import { View, Pressable, Image } from "react-native";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import { CollapsibleContent } from "./CollapsibleContent";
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
  readOnly = false,
  loadError,
  retry,
  reload,
  branchId,
  availabilityInHeader = false,
}: {
  service: ServiceDetail;
  readOnly?: boolean;
  loadError?: string;
  retry?: () => void;
  branchId?: string;
  availabilityInHeader?: boolean;
  reload: () => Promise<unknown>;
}) {
  const [section, setSection] = useState("branch"),
    [expanded, setExpanded] = useState<string | null>(branchId ?? null),
    [workerExpanded, setWorkerExpanded] = useState<string | null>(null),
    [workerPickerOpen, setWorkerPickerOpen] = useState(false);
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
    !readOnly &&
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
  const BranchContainer = branchId ? View : Card;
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
      } else { setWorker(null); setWorkerPickerOpen(false); }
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
        <>
        {!availabilityInHeader ? <View style={{ flexDirection: "row", gap: 8 }}>
          {branches.map(b => <AssignmentEditor loadError={loadError} retry={retry} key={b.id} lifecycleOnly compact controls="availability" serviceId={service.id} branch={b} />)}
        </View> : null}
        <Tabs
          value={section}
          onChange={(next) => requestLeave(() => setSection(next))}
          items={[
            { value: "branch", label: t("Branch settings") },
            { value: "workers", label: t("Workers") },
          ]}
        />
        </>
      ) : null}
      {!branchId || section === "branch" ? (
        <BranchContainer style={{ gap: 16 }}>
          {!branchId ? <Label>{t("Branch assignments")}</Label> : null}
          {branches.length ? (
            branches.map((b) => (
              <BranchContainer key={b.id} style={{ gap: 16 }}>
                {!branchId ? <Pressable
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
                </Pressable> : null}
                {branchId || expanded === b.branch_id ? (
                  <View style={{ gap: 20 }}>
                    <AssignmentSettings readOnly={readOnly} service={service} branch={b} />
                    {!branchId ? <AssignmentEditor loadError={loadError} retry={retry}
                      lifecycleOnly
                      serviceId={service.id}
                      branch={b}
                    /> : null}
                    <AssignmentPaymentFields readOnly={readOnly}
                      service={service}
                      branchId={b.branch_id}
                    />
                  </View>
                ) : null}
              </BranchContainer>
            ))
          ) : (
            <Muted>{t("No branches assigned.")}</Muted>
          )}
          {!branchId && canEdit && permits(org, ["VIEW_BRANCHES"]) ? (
            <>
              <Choice
                label={t("Choose branch")}
                value={branch}
                disabled={readOnly || busy || blocked}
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
                disabled={readOnly || busy || blocked || !branch}
                onChange={setConfirmed}
              />
              <Button
                variant="outline"
                label={t("Assign branch")}
                loading={busy}
                disabled={readOnly || blocked || !branch || !confirmed}
                onPress={() => void add("branches")}
              />
            </>
          ) : null}
        </BranchContainer>
      ) : null}
      {!branchId || section === "workers" ? (
        <BranchContainer style={{ gap: 12 }}>
          <Label style={{ fontSize: 14, fontWeight: "600" }}>{t(branchId ? "Workers who can perform this service" : "Worker assignments")}</Label>
          {branchId ? <Muted style={{ fontSize: 12 }}>{t("Only workers assigned to this branch appear here.")}</Muted> : null}
          {branchId && canEdit && permits(org, ["VIEW_WORKERS"]) && active.length ? <Button variant="outline" label={t("Assign worker")} disabled={readOnly || busy || blocked} onPress={() => requestLeave(() => { setWorker(null); setWorkerPickerOpen(!workerPickerOpen); })} /> : null}
          {canEdit && permits(org, ["VIEW_WORKERS"]) && active.length && (!branchId || workerPickerOpen) ? (
            <>
              {!branchId ? <OptionPicker
                label={t("Branch")}
                value={currentScope}
                disabled={readOnly || busy || blocked}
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
              /> : null}
              <Choice
                label={t(branchId ? "Worker" : "Choose worker")}
                placeholder={branchId ? t("Pick a worker at this branch") : undefined}
                value={worker}
                disabled={readOnly || busy || blocked || !currentScope}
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
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Button
                variant={branchId ? "primary" : "outline"}
                label={t(branchId ? "Add" : "Assign worker")}
                loading={busy}
                disabled={readOnly || blocked || !worker || !currentScope}
                onPress={() => void add("workers")}
              />
              {branchId ? <Button label={t("Cancel")} variant="secondary" disabled={busy} onPress={() => requestLeave(() => { setWorker(null); setWorkerPickerOpen(false); })} /> : null}
              </View>
            </>
          ) : null}
          {workers.length ? (
            workers.map((w) => (
              <Card key={w.id} style={{ padding: 12, borderRadius: 8, gap: 12 }}>
                <View style={{flexDirection:"row",alignItems:"center",gap:8}}>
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
                    flex: 1,
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  {w.worker.image?.path ? <Image source={{ uri: w.worker.image.path }} style={{ width: 40, height: 40, borderRadius: 12 }} /> : <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" }}><Label style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>{[w.worker.user.first_name, w.worker.user.last_name].filter(Boolean).map(name => name[0]).join("").slice(0, 2).toUpperCase() || "?"}</Label></View>}
                  <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                    <Label style={{ fontSize: 14, fontWeight: "600" }}>{w.worker.user.first_name} {w.worker.user.last_name}</Label>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                      {(!branchId || !w.branch_id) ? <Muted style={{ fontSize: 10 }}>{w.branch?.name ?? t("All branches")}</Muted> : null}
                      {w.skill_level ? <Label style={{ fontSize: 10, color: colors.warning, backgroundColor: colors["warning-subtle"], borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>{t(w.skill_level.toLowerCase())}</Label> : null}
                      {[w.duration_override_minutes, w.buffer_before_override_minutes, w.buffer_after_override_minutes, w.daily_limit_override, w.no_show_fee_override, w.skill_level].some(value => value != null) ? <Label style={{ fontSize: 10, color: colors.brand, backgroundColor: colors["brand-subtle"], borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>{t("Specific settings")}</Label> : null}
                      {(!w.is_active || !w.worker.is_active) ? <Muted style={{ fontSize: 10 }}>{t("Inactive")}</Muted> : null}
                    </View>
                    {w.worker.profession ? <Muted style={{ fontSize: 12 }}>{w.worker.profession}</Muted> : null}
                  </View>
                  {workerExpanded === w.id ? (
                    <ChevronDown size={18} color={colors["text-muted"]} />
                  ) : (
                    <ChevronRight size={18} color={colors["text-muted"]} />
                  )}
                </Pressable>
                {branchId ? <AssignmentEditor loadError={loadError} retry={retry} lifecycleOnly compact controls="remove" serviceId={service.id} worker={w} /> : null}
                </View>
                <CollapsibleContent open={workerExpanded === w.id} lazy>
                  <View style={{ gap: 20 }}>
                    <AssignmentSettings readOnly={readOnly} service={service} worker={w} onClose={branchId ? () => requestLeave(() => setWorkerExpanded(null)) : undefined}>
                      {branchId || w.branch_id ? (
                        <AssignmentPaymentFields readOnly={readOnly}
                          service={service}
                          branchId={(branchId ?? w.branch_id)!}
                          workerId={w.worker_id}
                        />
                      ) : null}
                    </AssignmentSettings>
                    {!branchId ? <AssignmentEditor loadError={loadError} retry={retry} lifecycleOnly serviceId={service.id} worker={w} /> : null}
                  </View>
                </CollapsibleContent>
              </Card>
            ))
          ) : (
            <Muted>{t("No workers assigned.")}</Muted>
          )}
          {!active.length ? (
            <Muted>{t("Assign an active branch before adding workers.")}</Muted>
          ) : null}
        </BranchContainer>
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
