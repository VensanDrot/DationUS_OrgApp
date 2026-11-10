import { isAxiosError } from "axios";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { CalendarClock, RefreshCw, Settings2, ShieldCheck, Mail, ArrowRight } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { View } from "react-native";
import { ResponsiveFields } from "./ResponsiveFields";
import { ResponsiveGrid } from "./ResponsiveGrid";
import { LoadingState } from "./LoadingState";
import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "./OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { PageHeader, ErrorState, EmptyState } from "./PageElements";
import { Pagination } from "./ListControls";
import { Field } from "./Field";
import {
  WorkflowPicker,
  OptionPicker,
  type WorkflowChoice,
} from "./WorkflowControls";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
type FollowUp = {
  id: string;
  customer_id: string;
  customer_name_snapshot: string;
  service_name_snapshot: string;
  worker_name_snapshot: string;
  branch_name: string;
  timezone: string;
  ends_at: string;
  due_at: string;
  opted_in: boolean;
  reminder_status: string | null;
};
type Service = {
  id: string;
  name: string;
  rebooking_interval_days: number | null;
  is_active: boolean;
};
export function Retention({ settings = false }: { settings?: boolean }) {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate
      permissions={
        settings ? ["VIEW_SERVICES"] : ["VIEW_CUSTOMERS", "VIEW_BOOKINGS"]
      }
    >
      <Content key={`${org?.id}:${settings}`} settings={settings} />
    </OrganizationGate>
  );
}
function Content({ settings }: { settings: boolean }) {
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [page, setPage] = useState(1),
    [future, setFuture] = useState("false"),
    [branch, setBranch] = useState<WorkflowChoice | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { value: string | null; busy: boolean }>>({});
  const reportDraft = useCallback((id: string, value: string | null, busy: boolean) => {
    setDrafts(previous => {
      if (previous[id]?.value === value && previous[id]?.busy === busy) return previous;
      return { ...previous, [id]: { value, busy } };
    });
  }, []);
  const dirty = Object.entries(drafts).filter(([, draft]) => draft.value !== null);
  const busy = Object.values(drafts).some(draft => draft.busy);
  const guard = useUnsavedChanges(dirty.length ? JSON.stringify(dirty) : null, busy);
  const q = usePaginatedQuery({
    queryKey: ["org", org.id, "retention", settings, page, future, branch?.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: (FollowUp | Service)[];
          total: number;
          page: number;
        }>(
          `/orgs/${org.id}/retention/${settings ? "services" : "follow-ups"}`,
          { params: { page, future, branch_id: branch?.id }, signal },
        )
      ).data,
  }, page, setPage, ["org", org.id, "retention", settings, future, branch?.id]);
  const denied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const retainSettings = settings && !!q.data && !denied;
  return (
    <Screen>
      <PageHeader
        title={t(settings ? "Rebooking reminders" : "Customer follow-up")}
        description={t(
          settings
            ? "Set a return interval for appointment services. Only customers who opt in receive email."
            : "Find customers due for another visit, based on their latest completed appointment.",
        )}
        actions={
          <>
            <Button variant="outline" label={t("Refresh")} leading={<RefreshCw size={16} color={colors.text} />}
              loading={q.isFetching} onPress={() => { void q.refetch(); }} />
            {settings && permits(org, ["VIEW_CUSTOMERS", "VIEW_BOOKINGS"]) ? (
              <Button variant="outline" label={t("Customer follow-up")}
                onPress={() => router.push("/customer-follow-up")} />
            ) : !settings && permits(org, ["VIEW_SERVICES"]) ? (
              <Button variant="outline" label={t("Reminder settings")} leading={<Settings2 size={16} color={colors.text} />}
                onPress={() => router.push("/customer-follow-up/settings")} />
            ) : null}
            {permits(org, ["VIEW_BILLING", "VIEW_BOOKINGS"]) ? (
              <Button variant="outline" label={t("Recovery report")}
                onPress={() => router.push("/recovery-report")} />
            ) : null}
          </>
        }
      />
      {settings ? (
        <Card style={{ padding: 20, flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
          <ShieldCheck size={20} color={colors.brand} />
          <View style={{ flex: 1, gap: 4 }}>
          <Label style={{ fontWeight: "600" }}>{t("Customer choice comes first")}</Label>
          <Muted>
            {t(
              "Intervals apply to completed visits. Email stays off until each customer opts in.",
            )}
          </Muted>
          </View>
        </Card>
      ) : (
        <Card style={{ padding: 20 }}>
          <ResponsiveFields columns={2}>
            <View style={{ gap: 8 }}>
              <WorkflowPicker
                orgId={org.id}
                kind="branch"
                label={t("Branch")}
                placeholder={t("All branches")}
                value={branch}
                onChange={(v) => {
                  setBranch(v);
                  setPage(1);
                }}
              />
              {branch ? (
                <Button
                  variant="ghost"
                  label={t("All branches")}
                  onPress={() => {
                    setBranch(null);
                    setPage(1);
                  }}
                />
              ) : null}
            </View>
            <OptionPicker
              label={t("Follow-up status")}
              value={future}
              onChange={(v) => {
                setFuture(v);
                setPage(1);
              }}
              options={[
                { value: "false", label: t("Needs another booking") },
                { value: "true", label: t("Already booked") },
              ]}
            />
          </ResponsiveFields>
        </Card>
      )}
      {q.error && retainSettings ? <ErrorState message={errorText(q.error, t("Unable to load. Try again."))} onRetry={() => { void q.refetch(); }} /> : null}
      {q.error && !retainSettings ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : q.isPending || !q.data ? (
        <LoadingState />
      ) : !q.data.items.length ? (
        <Card style={{ padding: 20 }}>
        <EmptyState paddingVertical={48} icon={<CalendarClock size={32} color={colors.brand} />}
          title={t(
            settings
              ? "No appointment services"
              : future === "true"
                ? "No returning customers booked yet"
                : "No customers due for follow-up",
          )}
          description={t(
            settings
              ? "Add an appointment service to configure rebooking reminders."
              : future === "true" ? "Customers with a due follow-up and an upcoming booking appear here."
              : "Enable a service interval to see follow-ups. Existing future bookings are kept separate.",
          )}
        >
          {!settings && permits(org, ["VIEW_SERVICES"]) ? <Button
            variant="outline" label={t("Reminder settings")} leading={<Settings2 size={16} color={colors.text} />}
            onPress={() => router.push("/customer-follow-up/settings")} /> : null}
        </EmptyState>
        </Card>
      ) : (
        <ResponsiveGrid minWidth={settings ? 900 : 520} max={settings ? 1 : 2}>
          {q.data.items.map((row) =>
            "rebooking_interval_days" in row ? (
              <ServiceRow
                key={row.id}
                service={row}
                loadError={q.error}
                reportDraft={reportDraft}
                onReview={reset => requestLeave(reset, [guard])}
              />
            ) : (
              <Card key={row.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Label style={{ fontWeight: "600", fontSize: 18 }}>
                      {row.customer_name_snapshot}
                    </Label>
                    <Muted>{row.service_name_snapshot} · {row.branch_name}</Muted>
                  </View>
                  <CalendarClock size={24} color={colors.brand} />
                </View>
                <ResponsiveGrid minWidth={180} max={2}>
                  <View style={{ gap: 4 }}>
                    <Muted>{t("Last visit")}</Muted>
                    <Label>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeZone: row.timezone,
                      }).format(new Date(row.ends_at))}
                    </Label>
                  </View>
                  <View style={{ gap: 4 }}>
                    <Muted>{t("Due for another visit")}</Muted>
                    <Label>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeZone: row.timezone,
                      }).format(new Date(row.due_at))}
                    </Label>
                  </View>
                  <View style={{ gap: 4 }}>
                    <Muted>{t("Last worker")}</Muted>
                    <Label>{row.worker_name_snapshot}</Label>
                  </View>
                  <View style={{ gap: 4 }}>
                    <Muted>{t("Reminder")}</Muted>
                    <View style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 999, backgroundColor: colors.page, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Mail size={14} color={colors.text} />
                      <Label style={{ fontSize: 12, fontWeight: "500", flexShrink: 1 }}>
                      {t(
                        !row.opted_in
                          ? "Not opted in"
                          : ((
                              {
                                PENDING: "Queued",
                                PROCESSING: "Sending",
                                SENT: "Sent",
                                FAILED: "Failed",
                                CANCELLED: "Cancelled",
                              } as Record<string, string>
                            )[row.reminder_status ?? ""] ?? "Not queued"),
                      )}
                      </Label>
                    </View>
                  </View>
                </ResponsiveGrid>
                <Button
                  variant="outline"
                  label={t("View customer")}
                  style={{ alignSelf: "flex-start" }}
                  trailing={<ArrowRight size={16} color={colors.text} />}
                  onPress={() =>
                    router.push({
                      pathname: "/record/[kind]/[id]",
                      params: { kind: "customers", id: row.customer_id },
                    })
                  }
                />
              </Card>
            ),
          )}
        </ResponsiveGrid>
      )}
      <Pagination
        total={q.data?.total ?? 0}
        pageSize={25}
        page={q.displayPage}
        hasMore={(q.data?.page ?? page) * 25 < (q.data?.total ?? 0)}
        busy={q.isFetching || busy}
        onChange={(next) => requestLeave(() => q.changePage(next), [guard])}
        onRefresh={() => {
          void q.refetch();
        }}
      />
      <Muted>
        {t(
          "Follow-ups cover the last 365 days. Each completed visit can trigger at most one reminder. Customer consent is managed in their account.",
        )}
      </Muted>
    </Screen>
  );
}
function ServiceRow({ service, loadError, reportDraft, onReview }: {
  service: Service;
  loadError?: unknown;
  reportDraft: (id: string, value: string | null, busy: boolean) => void;
  onReview: (reset: () => void) => void;
}) {
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    cache = useQueryClient(),
    [draft, setDraft] = useState({
      baseline: service.rebooking_interval_days,
      value: service.rebooking_interval_days?.toString() ?? "",
    });
  const current = service.rebooking_interval_days?.toString() ?? "";
  const baseline = draft.baseline?.toString() ?? "";
  const dirty = draft.value !== baseline;
  const serverChanged = baseline !== current;
  if (serverChanged && (!dirty || draft.value === current)) {
    setDraft({ baseline: service.rebooking_interval_days, value: current });
  }
  const days = draft.value;
  const conflict = dirty && serverChanged && days !== current;
  const setDays = (value: string) => setDraft(previous => ({ ...previous, value }));
  const canEdit = permits(org, ["UPDATE_SERVICE"], true),
    valid = days === "" || (/^\d+$/.test(days) && Number(days) >= 1 && Number(days) <= 365),
    changed = days !== current;
  const save = useMutation({
    mutationFn: () => {
      if (loadError || conflict || !canEdit || !valid || !changed) throw new Error(t("Unable to load. Try again."));
      return api.patch(`/orgs/${org.id}/retention/services/${service.id}`, {
        interval_days: days === "" ? null : Number(days),
      });
    },
    onSuccess: () =>
      cache.invalidateQueries({ queryKey: ["org", org.id, "retention"] }),
  });
  useEffect(() => { reportDraft(service.id, changed ? days : null, save.isPending); }, [reportDraft, service.id, changed, days, save.isPending]);
  useEffect(() => () => reportDraft(service.id, null, false), [reportDraft, service.id]);
  return (
    <Card style={{ padding: 20, gap: 12 }}>
      {conflict ? <ErrorState message={t("This record changed. Refresh and review before continuing.")} onRetry={() => { if (!save.isPending) onReview(() => setDraft({ baseline: service.rebooking_interval_days, value: current })); }} /> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
        <View style={{ gap: 8 }}>
          <Label style={{ fontWeight: "600" }}>{service.name}</Label>
          {!service.is_active ? <Muted style={{ fontSize: 12 }}>{t("Inactive")}</Muted> : null}
          <View style={{ alignSelf: "flex-start", borderRadius: 999, backgroundColor: colors.page, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Muted style={{ fontSize: 12, fontWeight: "500" }}>{t(service.rebooking_interval_days === null ? "Reminders off" : "Reminders enabled")}</Muted>
          </View>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <View style={{ width: 148 }}>
            <Field label={t("Return interval in days")} accessibilityLabel={`${t("Return interval in days")} — ${service.name}`}
              value={days} onChangeText={setDays} placeholder={t("Off")}
              keyboardType="number-pad" editable={canEdit && !save.isPending && !loadError && !conflict} />
          </View>
          <Button label={t("Save")} disabled={!canEdit || !valid || !changed || !!loadError || conflict}
            loading={save.isPending} onPress={() => save.mutate()} />
        </View>
      </View>
      <Muted>{t("Leave empty to turn reminders off.")}</Muted>
      {!valid ? (
        <Label accessibilityRole="alert" style={{ color: colors.danger }}>{t("Enter a whole number from 1 to 365.")}</Label>
      ) : null}
      {save.isSuccess && !changed ? <Label accessibilityLiveRegion="polite">{t("Saved")}</Label> : null}
      {save.error ? (
        <Label accessibilityRole="alert">
          {errorText(save.error, t("Unable to save. Try again."))}
        </Label>
      ) : null}
    </Card>
  );
}
