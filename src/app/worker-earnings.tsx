import { RefreshCw } from "lucide-react-native";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { OptionPicker } from "../components/WorkflowControls";
import { CsvExport } from "../components/CsvExport";
import { type EntityChoice } from "../components/ApiChoice";
import { reportCsv } from "../lib/reportCsv";
import { LoadingState } from "../components/LoadingState";
import { View, Animated, Pressable } from "react-native";
import { PageHeader, EmptyState, Tabs } from "../components/PageElements";
import { fonts, useTheme } from "../design/theme";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, subDays, addDays, parseISO } from "date-fns";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { DateField } from "../components/DateField";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
const columns = [
  ["service_visits", "Service visits"],
  ["class_sessions", "Class sessions"],
  ["assisted_sessions", "Assisted class sessions"],
  ["class_attendances", "Class attendances"],
  ["completed_visits", "Completed visits"],
  ["cancelled_visits", "Cancelled / no-show"],
  ["booked_cents", "Booking value"],
  ["coverage_cents", "Prepaid coverage"],
  ["collected_cents", "Collected"],
  ["refunded_cents", "Refunded"],
  ["net_cents", "Net collected"],
  ["tips_cents", "Net tips"],
  ["fees_cents", "Net policy fees"],
] as const;
type Metric = (typeof columns)[number][0];
type Row = Record<Metric, number> & {
  worker_id: string;
  worker_name: string;
  currency: string;
};
export default function Page() {
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS", "VIEW_BILLING"]}>
      <Report />
    </OrganizationGate>
  );
}
function Report() {
  const t = useT();
  const { colors } = useTheme();
  const [tab, setTab] = useState<"money" | "visits">("money");
  const [branch, setBranch] = useState<EntityChoice | null>(null),
    [worker, setWorker] = useState<EntityChoice | null>(null);
  const [help, setHelp] = useState(false);
  const [scrollX] = useState(() => new Animated.Value(0));
  const locale = usePreferences((s) => s.locale);
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const [from, setFrom] = useState(() =>
    format(subDays(new Date(), 29), "yyyy-MM-dd"),
  );
  const [to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const days = (Date.parse(to) - Date.parse(from)) / 86400000;
  const valid = Number.isFinite(days) && days >= 0 && days <= 365;
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "earnings", from, to, branch?.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          workers: Row[];
          branches: { id: string; name: string; is_active: boolean }[];
        }>(`/orgs/${org.id}/worker-earnings`, {
          params: { from_date: from, to_date: to, branch_id: branch?.id },
          signal,
        })
      ).data,
    enabled: valid,
  });
  const rows = (q.data?.workers ?? []).filter(
    (row) => !worker || row.worker_id === worker.id,
  );
  const reportReady = valid && !!q.data && !q.error;
  const shownColumns = columns.filter(([key]) => {
    const collection = ["collected_cents", "refunded_cents", "net_cents", "tips_cents", "fees_cents"].includes(key);
    return tab === "money" ? collection : !collection;
  });
  const money = (c: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      c / 100,
    );
  return (
    <Screen
      onRefresh={
        valid
          ? () => {
              void q.refetch();
            }
          : undefined
      }
      refreshing={q.isRefetching}
    >
      <PageHeader
        title={t("Worker earnings")}
        description={t(
          "Review each worker’s visits, collections and tips to prepare payroll.",
        )}
        actions={
          <>
            <Button
              variant="outline"
              label={t("Refresh")}
              leading={<RefreshCw size={16} color={colors["text-muted"]} />}
              disabled={!valid}
              loading={q.isFetching}
              onPress={() => {
                void q.refetch();
              }}
            />
            <CsvExport primary
              name="worker-earnings"
              disabled={!reportReady || q.isFetching || !rows.length}
              load={async () => {
                const result = await q.refetch({ throwOnError: true });
                if (!result.data)
                  throw new Error(t("Unable to export. Try again."));
                return reportCsv([
                  [
                    "From",
                    "To",
                    "Branch",
                    "Worker",
                    "Currency",
                    "Report basis",
                    ...columns.map(([, label]) => label),
                  ].map((label) => t(label)),
                  ...result.data.workers
                    .filter((r) => !worker || r.worker_id === worker.id)
                    .map((r) => [
                      from,
                      to,
                      branch?.label ?? t("All branches"),
                      r.worker_name,
                      r.currency,
                      t(
                        "Visits use visit dates; money uses payment record dates in branch time zones. Collections include tax, exclude tips and are before processing fees. Net means after refunds, not worker pay.",
                      ) +
                        " " +
                        t(
                          "Figures follow the worker currently assigned to each booking. Reassigning a booking changes historical reports; exports are not locked payroll records.",
                        ),
                      ...columns.map(([key]) =>
                        key.endsWith("_cents")
                          ? Number((r[key] / 100).toFixed(2))
                          : r[key],
                      ),
                    ]),
                ]);
              }}
            />
          </>
        }
      />
      <Card style={{ padding: 20 }}>
        <ResponsiveFields columns={4} phoneColumns={2}>
          <DateField
            label={t("From")}
            value={from}
            minimumDate={subDays(parseISO(to), 365)}
            maximumDate={parseISO(to)}
            onChange={(v) => {
              setFrom(v);
              setWorker(null);
            }}
          />
          <DateField
            label={t("To")}
            value={to}
            minimumDate={parseISO(from)}
            maximumDate={addDays(parseISO(from), 365)}
            onChange={(v) => {
              setTo(v);
              setWorker(null);
            }}
          />
          <OptionPicker
            label={t("Branch")}
            value={branch?.id ?? ""}
            onChange={(id) => {
              const b = q.data?.branches?.find((x) => x.id === id);
              setBranch(b ? { id: b.id, label: b.name } : null);
              setWorker(null);
            }}
            options={[
              { value: "", label: t("All branches") },
              ...(q.data?.branches ?? []).map((b) => ({
                value: b.id,
                label: b.name,
              })),
            ]}
          />
          <OptionPicker
            label={t("Worker")}
            value={worker?.id ?? ""}
            onChange={(id) => {
              const w = q.data?.workers.find((x) => x.worker_id === id);
              setWorker(w ? { id: w.worker_id, label: w.worker_name } : null);
            }}
            options={[
              { value: "", label: t("All workers") },
              ...new Map(
                (q.data?.workers ?? []).map((w) => [
                  w.worker_id,
                  { value: w.worker_id, label: w.worker_name },
                ]),
              ).values(),
            ]}
          />
        </ResponsiveFields>
      </Card>

      {!valid ? (
        <Label accessibilityRole="alert">
          {t("Choose a valid date range of up to 366 days.")}
        </Label>
      ) : null}
      {q.isFetching ? <LoadingState /> : null}
      {q.error ? (
        <Label accessibilityRole="alert">
          {errorText(q.error, t("Unable to load. Try again."))}
        </Label>
      ) : null}
      {reportReady
        ? [
            ...new Set(
              rows.map((r) => r.currency),
            ),
          ].map((currency) => (
            <ResponsiveFields key={currency} columns={3}>
              {(
                [
                  ["net_cents", "Net collected"],
                  ["tips_cents", "Net tips"],
                  ["booked_cents", "Booking value"],
                ] as const
              ).map(([key, label]) => (
                <Card key={key} style={{ padding: 20, gap: 8 }}>
                  <Muted>
                    {t(label)} · {currency}
                  </Muted>
                  <Label
                    style={{
                      fontFamily: fonts.semibold,
                      fontSize: 24,
                      lineHeight: 32,
                    }}
                  >
                    {money(
                      q
                        .data!.workers.filter(
                          (r) =>
                            r.currency === currency &&
                            (!worker || r.worker_id === worker.id),
                        )
                        .reduce((n, r) => n + r[key], 0),
                      currency,
                    )}
                  </Label>
                </Card>
              ))}
            </ResponsiveFields>
          ))
        : null}
      {reportReady ? <Card>
        <Label style={{ fontFamily: fonts.semibold, fontSize: 16 }}>
          {t("By worker")}
        </Label>
        <Muted>
          {t(
            "Visits use the visit date. Collections, refunds and tips use the payment record date, in each branch’s time zone.",
          )}
        </Muted>
        <Muted>{t("Net collected includes tax and is before processing fees. Tips are separate. These amounts are not worker pay.")}</Muted>
        <Muted>{t("Figures follow the worker currently assigned to each booking. Reassigning a booking changes historical reports; exports are not locked payroll records.")}</Muted>
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "money", label: t("Collections and tips") },
            { value: "visits", label: t("Visit activity") },
          ]}
        />
        {rows.length ? (
          <Animated.ScrollView horizontal showsHorizontalScrollIndicator scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })}>
            <View>
              <View
                style={{
                  flexDirection: "row",
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                  paddingVertical: 16,
                }}
              >
                <Animated.View style={{ width: 160, zIndex: 1, backgroundColor: colors.surface, transform: [{translateX: scrollX}] }}>
                  <Label style={{ fontFamily: fonts.semibold }}>{t("Worker")}</Label>
                </Animated.View>
                {shownColumns.map(([key, label]) => (
                  <Label
                    key={key}
                    style={{
                      width: 120,
                      paddingHorizontal: 8,
                      textAlign: "right",
                      fontFamily: fonts.medium,
                    }}
                  >
                    {t(label)}
                  </Label>
                ))}
              </View>
              {rows.map((r) => (
                  <View
                    key={r.worker_id + r.currency}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      borderBottomWidth: 1,
                      borderColor: colors.border,
                      paddingVertical: 16,
                    }}
                  >
                    <Animated.View style={{ width: 160, paddingRight: 8, zIndex: 1, backgroundColor: colors.surface, transform: [{translateX: scrollX}] }}>
                      <Label style={{ fontFamily: fonts.medium }}>
                        {r.worker_name}
                      </Label>
                      <Muted>{r.currency}</Muted>
                    </Animated.View>
                    {shownColumns.map(([key]) => (
                      <Label
                        key={key}
                        style={{
                          width: 120,
                          paddingHorizontal: 8,
                          textAlign: "right",
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {key.endsWith("_cents") ? money(r[key], r.currency) : String(r[key])}
                      </Label>
                    ))}
                  </View>
                ))}
            </View>
          </Animated.ScrollView>
        ) : (
          <EmptyState
            title={t("No worker activity in this period")}
            description={t("Try a different date range, branch or worker.")}
          />
        )}
      </Card> : null}
      <Card>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: help }}
          onPress={() => setHelp(!help)}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Label style={{ fontFamily: fonts.semibold }}>
            {help ? "▾ " : "▸ "}
            {t("How to use this report")}
          </Label>
        </Pressable>
        {help ? (
          <>
            <Muted>
              {t(
                "Collections include tax, exclude tips and customer fees, and count only successful payments. Net collected deducts refunds. Net tips deducts refunded tips. Policy fees are separate.",
              )}
            </Muted>
            <Muted>{t("Assisted class sessions count each booked session once per assistant, with no revenue or tips allocated to assistants.")}</Muted>
            <Muted>{t("Booking value excludes cancelled visits, no-shows and prepaid coverage. Coverage is a face value, not new income; enrollment sales are not allocated to workers. Class attendances count participants; class sessions count distinct sessions per worker.")}</Muted>
            <Muted>
              {t(
                "Amounts belong to the worker currently assigned to the booking, including inactive workers. Assistant instructors are not allocated revenue. This is a preparation report, not wages owed or payroll paid; commission, processor fees and payouts are not calculated.",
              )}
            </Muted>
          </>
        ) : null}
      </Card>
    </Screen>
  );
}
