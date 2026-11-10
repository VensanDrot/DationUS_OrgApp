import { isAxiosError } from "axios";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { View } from "react-native";
import { CalendarX2 } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { SheetPresence } from "../components/SheetPresence";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { LoadingState } from "../components/LoadingState";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "../components/OrganizationGate";
import { PageHeader, ErrorState, EmptyState } from "../components/PageElements";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import {
  WorkflowPicker,
  CheckField,
  type WorkflowChoice,
} from "../components/WorkflowControls";
import { DateField } from "../components/DateField";
import { Field } from "../components/Field";
import { Sheet } from "../components/Sheet";
import { Pagination } from "../components/ListControls";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
type Item = {
  id: string;
  kind: "BOOKING" | "CLASS";
  label: string;
  starts_at: string;
  status: string;
  error?: string;
};
type Closure = {
  id: string;
  branch_id: string;
  branch_name?: string;
  worker_id?: string;
  worker_name?: string;
  timezone?: string;
  actor_name?: string;
  local_date: string;
  reason: string;
  status: string;
  items: Item[];
};
export default function Page() {
  const org = useOrganization((s) => s.organization),
    { closure } = useLocalSearchParams<{ closure?: string }>();
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <Content key={`${org?.id}:${closure}`} focused={closure} />
    </OrganizationGate>
  );
}
function Content({ focused }: { focused?: string }) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient();
  const [branch, setBranch] = useState<WorkflowChoice | null>(null),
    [worker, setWorker] = useState<WorkflowChoice | null>(null),
    [date, setDate] = useState(""),
    [reason, setReason] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [operationKey, setKey] = useState(randomUUID),
    [page, setPage] = useState(1),
    [cancelling, setCancelling] = useState<Closure | null>(null);
  const reset = () => {
    setConfirmed(false);
    setKey(randomUUID());
  };
  const refresh = () => cache.invalidateQueries({ queryKey: ["org", org.id] });
  const q = usePaginatedQuery({
    queryKey: ["org", org.id, "day-closures", page, focused],
    queryFn: async ({ signal }) =>
      (
        await api.get<{ items: Closure[]; total: number }>(
          `/orgs/${org.id}/day-closures`,
          { params: { page: focused ? 1 : page, closure_id: focused }, signal },
        )
      ).data,
  }, page, setPage, ["org", org.id, "day-closures", focused]);
  const preview = useQuery({
    queryKey: ["org", org.id, "day-preview", branch?.id, worker?.id, date],
    enabled: !!branch && !!date && !focused,
    queryFn: async ({ signal }) =>
      (
        await api.get<{ items: Item[]; digest: string; timezone: string }>(
          `/orgs/${org.id}/day-closures/preview`,
          {
            params: { branch_id: branch?.id, worker_id: worker?.id, date },
            signal,
          },
        )
      ).data,
  });
  const close = useMutation({
    mutationFn: () => {
      if (preview.error || preview.isFetching || !preview.data || !confirmed || reason.trim().length < 3 || !permits(org, ["MANAGE_SCHEDULES", "CANCEL_BOOKING"]))
        throw new Error(t("Unable to load. Try again."));
      return api.post(`/orgs/${org.id}/day-closures`, {
        branch_id: branch?.id,
        worker_id: worker?.id,
        date,
        reason,
        preview_digest: preview.data?.digest,
        operation_key: operationKey,
      });
    },
    onSuccess: async () => {
      reset();
      await refresh();
    },
    onError: () => {
      setConfirmed(false);
      void preview.refetch();
    },
  });
  const cancel = useMutation({
    mutationFn: (id: string) => {
      if (q.error || q.isFetching || !permits(org, ["CANCEL_BOOKING"]))
        throw new Error(t("Unable to load. Try again."));
      return api.post(`/orgs/${org.id}/day-closures/${id}/cancel`, {});
    },
    onSuccess: async () => {
      setCancelling(null);
      await refresh();
    },
  });
  const denied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  useUnsavedChanges(reason.trim() ? reason : null, close.isPending || cancel.isPending);
  const {colors} = useTheme();
  const format = (v: string, zone = "UTC") =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: zone,
    }).format(new Date(v));
  return (
    <Screen>
      <PageHeader
        title={t("Day closures")}
        description={t(
          "Block a worker or branch for a day, then move or cancel affected bookings.",
        )}
        actions={
          <Button
            variant="outline"
            label={t("Cancellation recovery")}
                    disabled={close.isPending || cancel.isPending}
            onPress={() => router.push("/booking-recovery")}
          />
        }
      />
      {!focused ? (
        <Card style={{padding:20,gap:20}}>
          <View style={{flexDirection:"row",alignItems:"center",gap:12}}><CalendarX2 size={24} color={colors.text}/><Label style={{fontWeight:"600",fontSize:16}}>{t("Choose the affected day")}</Label></View>
          <ResponsiveFields columns={3}>
            <WorkflowPicker
              orgId={org.id}
              disabled={close.isPending}
              kind="branch"
              recovery
              label={t("Branch")}
              placeholder={t("Choose branch")}
              value={branch}
              onChange={(v) => {
                setBranch(v);
                setWorker(null);
                reset();
              }}
            />
            {branch ? (
              <WorkflowPicker
                orgId={org.id}
                disabled={close.isPending}
                kind="worker"
                recovery
                branchId={branch.id}
                label={t("Worker (optional)")}
                placeholder={t("Whole branch")}
                value={worker}
                onChange={(v) => {
                  setWorker(v);
                  reset();
                }}
              />
            ) : <View style={{gap:8}}><Muted>{t("Worker (optional)")}</Muted><Label>{t("Choose branch")}</Label></View>}
            {worker ? (
              <Button
                variant="ghost"
                label={t("Whole branch")}
                disabled={close.isPending}
                onPress={() => {
                  setWorker(null);
                  reset();
                }}
              />
            ) : null}
            <DateField
              disabled={close.isPending}
              label={t("Affected date")}
              placeholder={t("Pick a date")}
              value={date}
              onChange={(v) => {
                setDate(v);
                reset();
              }}
            />
          </ResponsiveFields>
          {preview.isFetching ? (
            <LoadingState />
          ) : preview.error ? (
            <ErrorState
              message={errorText(
                preview.error,
                t("Unable to load. Try again."),
              )}
              onRetry={() => {
                void preview.refetch();
              }}
            />
          ) : preview.data ? (
            <>
              <Muted>
                {t(
                  "Classes are listed once. Cancelling a class affects every attendee.",
                )}
              </Muted>
              {preview.data.items.map((i) => (
                <Card key={i.id}>
                  <Label>
                    {i.label} · {t(i.kind === "CLASS" ? "Class" : "Booking")}
                  </Label>
                  <Muted>{format(i.starts_at, preview.data.timezone)}</Muted>
                </Card>
              ))}
              {!preview.data.items.length ? (
                <Muted>{t("No affected bookings")}</Muted>
              ) : null}
              <Field
                editable={!close.isPending}
                label={t("Reason")}
                value={reason}
                maxLength={500}
                onChangeText={(v) => {
                  setReason(v);
                  reset();
                }}
              />
              <CheckField
                label={t(
                  "I reviewed the day. Block new bookings; I will resolve existing visits below.",
                )}
                value={confirmed}
                onChange={setConfirmed}
                disabled={close.isPending}
              />
              {close.error ? (
                <Label accessibilityRole="alert">
                  {errorText(close.error, t("Unable to save. Try again."))}
                </Label>
              ) : null}
              <Button
                label={t("Close this day")}
                disabled={
                  !permits(org, ["MANAGE_SCHEDULES", "CANCEL_BOOKING"]) ||
                  !confirmed ||
                  reason.trim().length < 3 ||
                  preview.isFetching
                }
                loading={close.isPending}
                onPress={() => close.mutate()}
              />
            </>
          ) : null}
        </Card>
      ) : (
        <Button
          variant="outline"
          label={t("Show all closures")}
          onPress={() => router.replace("/day-closures")}
        />
      )}
      <Label style={{ fontWeight: "700", fontSize: 18 }}>
        {t("Day closure history")}
      </Label>
      {q.isPending ? (
        <LoadingState />
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : !q.data.items.length ? (
        <EmptyState title={t("No day closures yet")} />
      ) : (
        [false,true].map(resolved => {
          const rows=q.data.items.filter(row=>(row.status === "COMPLETE") === resolved);
          return rows.length ? <View key={String(resolved)} style={{gap:16}}>
          <Label style={{fontWeight:"600",fontSize:16}}>{t(resolved ? "Resolved closures" : "Closures needing attention")}</Label>
          {rows.map((row) => (
          <Card key={row.id} style={{padding:20,gap:20}}>
            <View style={{gap:4}}>
            <Label style={{ fontWeight: "700", fontSize: 18 }}>
              {new Intl.DateTimeFormat(locale, {
                dateStyle: "full",
                timeZone: "UTC",
              }).format(new Date(`${row.local_date}T12:00:00Z`))}
            </Label>
            <Label>
              {row.branch_name} ·{" "}
              {row.worker_id
                ? row.worker_name || t("Worker")
                : t("Whole branch")}
            </Label>
            </View>
            <Muted style={{alignSelf:"flex-start",borderRadius:99,paddingHorizontal:12,paddingVertical:4,color:row.status === "COMPLETE" ? colors.success : colors.warning,backgroundColor:row.status === "COMPLETE" ? colors["success-subtle"] : colors["warning-subtle"]}}>
              {row.status === "COMPLETE"
                ? t("All visits resolved")
                : `${row.items.filter((i) => i.status !== "DONE").length} · ${t("Needs review")}`}
            </Muted>
            <View style={{backgroundColor:colors["surface-soft"],padding:12,borderRadius:12}}><Label><Label style={{fontWeight:"600"}}>{t("Reason")}: </Label>{row.reason}</Label></View>
            {row.actor_name ? (
              <Muted>
                {t("Closed by")}: {row.actor_name}
              </Muted>
            ) : null}
            {row.status !== "COMPLETE" ? (
              <>
                <Muted>
                  {t(
                    "New bookings are blocked. Review each visit, move it if possible, then cancel only what remains.",
                  )}
                </Muted>
                {permits(org, ["UPDATE_BOOKING"]) ? (
                  <Button
                    label={t("Find replacement")}
                    disabled={close.isPending || cancel.isPending}
                    onPress={() =>
                      router.push({
                        pathname: "/booking-recovery",
                        params: { closure: row.id },
                      })
                    }
                  />
                ) : null}
                {permits(org, ["CANCEL_BOOKING"]) ? (
                  <Button
                    variant="outline"
                    label={t("Cancel remaining visits")}
                    disabled={close.isPending || cancel.isPending}
                    onPress={() => {
                      cancel.reset();
                      setCancelling(row);
                    }}
                  />
                ) : null}
              </>
            ) : null}
            {row.items.map((item) => (
              <Card key={item.id}>
                <Label style={{ fontWeight: "700" }}>{item.label}</Label>
                <Muted>
                  {t(item.kind === "CLASS" ? "Class" : "Booking")} ·{" "}
                  {format(item.starts_at, row.timezone)} ·{" "}
                  {row.timezone || "UTC"}
                </Muted>
                <Label>
                  {t(
                    item.status === "DONE"
                      ? "Resolved"
                      : item.status === "FAILED"
                        ? "Cancellation failed — review and retry"
                        : "Review or move this visit",
                  )}
                </Label>
                {item.error ? (
                  <Label accessibilityRole="alert">{item.error}</Label>
                ) : null}
                <Button
                  variant="outline"
                  label={t(
                    item.kind === "CLASS"
                      ? "Manage whole class"
                      : "View booking",
                  )}
                  disabled={close.isPending || cancel.isPending}
                  onPress={() =>
                    router.push({
                      pathname:
                        item.kind === "CLASS" ? "/class/[id]" : "/booking/[id]",
                      params: { id: item.id },
                    })
                  }
                />
              </Card>
            ))}
          </Card>
        ))}</View> : null;
        })
      )}
      <Pagination total={q.data?.total} pageSize={25}
        page={q.displayPage}
        hasMore={!focused && q.displayPage * 25 < (q.data?.total ?? 0)}
        busy={q.isFetching || close.isPending || cancel.isPending}
        onChange={q.changePage}
        onRefresh={() => {
          void q.refetch();
        }}
      />
      <SheetPresence>{cancelling && !denied ? (
        <Sheet
          title={t("Cancel remaining visits")}
          busy={cancel.isPending}
          onClose={() => setCancelling(null)}
        >
          <Muted>
            {t("Review before cancelling. This action cannot be undone.")}
          </Muted>
          <Label>
            {cancelling.local_date} · {cancelling.branch_name}
          </Label>
          <Label>
            {cancelling.items.filter((i) => i.status !== "DONE").length} ·{" "}
            {t("Visits to check for cancellation")}
          </Label>
          <Muted>
            {t(
              "Moved visits are checked again and skipped. Cancelling a class affects every attendee. Refunds follow the existing payment policy.",
            )}
          </Muted>
          {q.error ? <ErrorState
            message={errorText(q.error, t("Unable to load. Try again."))}
            onRetry={() => { void q.refetch(); }}
          /> : null}
          {cancel.error ? (
            <Label accessibilityRole="alert">
              {errorText(cancel.error, t("Unable to save. Try again."))}
            </Label>
          ) : null}
          <Button
            variant="outline"
            label={t("Keep visits")}
            disabled={cancel.isPending}
            onPress={() => setCancelling(null)}
          />
          <Button
            variant="danger"
            label={t("Confirm cancellation")}
            disabled={!!q.error || q.isFetching}
            loading={cancel.isPending}
            onPress={() => cancel.mutate(cancelling.id)}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </Screen>
  );
}
