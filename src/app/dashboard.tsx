import { SheetPresence } from "../components/SheetPresence";
import { SegmentedControl } from "../components/SegmentedControl";
import { DashboardConfirm } from "../components/DashboardConfirm";
import { LoadingState } from "../components/LoadingState";
import { Pressable, View, useWindowDimensions } from "react-native";
import {
  CalendarClock,
  CircleHelp,
  CalendarCheck,
  TrendingUp,
  TrendingDown,
  CircleDollarSign,
  UsersRound,
  CheckCircle2,
  LayoutDashboard,
  Activity,
  ChevronDown,
} from "lucide-react-native";
import { Sheet } from "../components/Sheet";
import { ResponsiveGrid } from "../components/ResponsiveGrid";
import { TabPanel } from "../components/TabPanel";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { format, subDays } from "date-fns";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { PageHeader, Tabs } from "../components/PageElements";
import { OptionPicker } from "../components/WorkflowControls";
import { DateField } from "../components/DateField";
import {
  IncomeTrendChart,
  ServiceMixChart,
} from "../components/DashboardCharts";
import { RowLink } from "../components/ListControls";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { fonts, useTheme } from "../design/theme";
import { validDashboardDates } from "../lib/dashboard";
import type {
  DashboardAnalytics,
  DashboardAnalyticsRange,
  DashboardToday,
  DashboardSummary,
  DashboardTopServices,
  DashboardWorkerUtilization,
} from "../types/dashboard.types";

export default function Page() {
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <Dashboard />
    </OrganizationGate>
  );
}
function Dashboard() {
  const queryClient = useQueryClient();
  const t = useT(),
    { colors } = useTheme(),
    locale = usePreferences((s) => s.locale);
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!;
  const billing = permits(org, ["VIEW_BILLING"]);
  const [requestedTab, setTab] = useState(billing ? "overview" : "operations");
  const tab =
    requestedTab === "overview" && !billing ? "operations" : requestedTab;
  const [branch, setBranch] = useState("");
  const {width, fontScale} = useWindowDimensions();
  const wideControls = width >= 800 * Math.max(1, fontScale);
  const [range, setRange] = useState<DashboardAnalyticsRange>("month");
  const [period, setPeriod] = useState("week");
  const [from, setFrom] = useState(() =>
    format(subDays(new Date(), 29), "yyyy-MM-dd"),
  );
  const [to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [currency, setCurrency] = useState("");
  const [breakdown, setBreakdown] = useState(false);
  const [help, setHelp] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const custom =
    tab === "overview"
      ? range === "custom"
      : tab === "performance" && period === "custom";
  const valid = !custom || validDashboardDates(from, to);
  const base = { branch_id: branch || undefined };
  const periodParams = {
    ...base,
    period: period === "month" ? "month" : "week",
    ...(custom ? { from_date: from, to_date: to } : {}),
  };
  const useDashboardQuery = <T,>(
    endpoint: string,
    params: Record<string, unknown>,
    enabled: boolean,
  ) =>
    useQuery({
      queryKey: ["org", org.id, user.id, "dashboard", endpoint, params],
      queryFn: async ({ signal }) =>
        (
          await api.get<T>(`/orgs/${org.id}/dashboard/${endpoint}`, {
            params,
            signal,
          })
        ).data,
      enabled,
    });
  // Today also supplies every scoped branch for the filter, including inactive branches.
  const branchData = useDashboardQuery<DashboardToday>("today", {}, true);
  const today = useDashboardQuery<DashboardToday>(
    "today",
    branch ? base : {},
    tab !== "performance",
  );
  const analytics = useDashboardQuery<DashboardAnalytics>(
    "analytics",
    {
      ...base,
      range,
      ...(range === "custom" ? { from_date: from, to_date: to } : {}),
    },
    billing && tab === "overview" && valid,
  );
  const summary = useDashboardQuery<DashboardSummary>(
    "summary",
    tab === "operations" ? { ...base, period: "month" } : periodParams,
    tab !== "overview" && valid,
  );
  const utilization = useDashboardQuery<DashboardWorkerUtilization>(
    "worker-utilization",
    periodParams,
    tab === "performance" && valid,
  );
  const services = useDashboardQuery<DashboardTopServices>(
    "top-services",
    periodParams,
    tab === "performance" && valid,
  );
  const activeQueries =
    tab === "overview"
      ? [analytics, today]
      : tab === "operations"
        ? [today, summary]
        : [summary, utilization, services];
  const failed = activeQueries.find((q) => q.error)?.error;
  const loading = activeQueries.some((q) => q.isPending);
  const selected =
    analytics.data?.currencies.find((c) => c.currency === currency) ??
    analytics.data?.currencies[0];
  const money = (n: number, code = selected?.currency ?? "USD") =>
    new Intl.NumberFormat(locale, { style: "currency", currency: code }).format(
      n / 100,
    );
  const values = (items: { currency: string; amount_cents: number }[]) =>
    items.length
      ? items.map((v) => money(v.amount_cents, v.currency)).join(" · ")
      : "—";
  const refresh = () => {
    // Two observers can share the unfiltered today query. Refresh each active
    // cache entry once, without fetching disabled or unauthorized reports.
    void queryClient.refetchQueries({
      queryKey: ["org", org.id, user.id, "dashboard"],
      type: "active",
    });
  };
  const heading = (text: string) => (
    <Label
      accessibilityRole="header"
      style={{ fontSize: 16, fontFamily: fonts.semibold }}
    >
      {t(text)}
    </Label>
  );
  const metric = (label: string, value: string, detail?: string) => {
    const Icon = (
      {
        "Booked appointment value": CalendarCheck,
        "Customer payments": TrendingUp,
        "Business earnings": CheckCircle2,
        "Refunds sent": TrendingDown,
        "Payment fees": CircleDollarSign,
        "Worker tips": UsersRound,
      } as Record<string, typeof CalendarCheck>
    )[label];
    const featured = label === "Business earnings";
    const compact = ["Refunds sent", "Payment fees", "Worker tips"].includes(
      label,
    );
    const compactDetail: Record<string, string> = {
      "Booked appointment value": t("{{count}} scheduled appointments", {
        count: analytics.data?.booking_count ?? 0,
      }),
      "Business earnings": "After payment-related deductions",
      "Worker tips": "Set aside for workers",
    };
    return (
      <Card
        style={{
          flex: 1,
          borderRadius: 8,
          padding: compact ? 16 : 20,
          gap: 4,
          ...(featured
            ? {
                backgroundColor: colors["brand-subtle"],
                borderColor: colors.brand,
              }
            : {}),
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {Icon && <Icon size={16} color={colors["text-subtle"]} />}
          <Label
            style={{
              flexShrink: 1,
              fontFamily: fonts.medium,
              color: colors["text-muted"],
            }}
          >
            {t(label)}
          </Label>
          {detail && (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              accessibilityLabel={`${t("More information")}: ${t(label)}`}
              onPress={() => setHelp({ title: label, description: detail })}
              style={{
                width: 28,
                height: 28,
                alignItems: "center",
                justifyContent: "center",
                marginVertical: -4,
              }}
            >
              <CircleHelp size={16} color={colors["text-subtle"]} />
            </Pressable>
          )}
        </View>
        <Label
          style={{
            fontSize: compact ? 20 : featured ? 30 : 24,
            lineHeight: compact ? 28 : featured ? 36 : 32,
            marginTop: 4,
            fontFamily: fonts.semibold,
            color: label === "Business earnings" ? colors.brand : colors.text,
          }}
        >
          {value}
        </Label>
        {detail && (
          <Muted
            style={{
              fontSize: 12,
              lineHeight: 16,
              color: colors["text-subtle"],
            }}
          >
            {t(compactDetail[label] ?? detail)}
          </Muted>
        )}
      </Card>
    );
  };
  const upcoming = (
    <Card>
      {heading("Upcoming appointments")}
      <Muted>
        {t(
          "The next pending and confirmed bookings across the selected branches.",
        )}
      </Muted>
      {!today.data?.upcoming.length && (
        <Muted>{t("No upcoming appointments")}</Muted>
      )}
      {today.data?.upcoming
        .slice(0, tab === "overview" ? 5 : undefined)
        .map((b) => (
          <View
            key={b.id}
            style={{
              paddingVertical: 12,
              gap: 6,
              borderTopWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Label style={{ fontFamily: fonts.semibold }}>
              {b.customer_name_snapshot}
            </Label>
            <Label>{b.service_name_snapshot}</Label>
            <Muted>
              {new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: b.branch_timezone_snapshot,
              }).format(new Date(b.starts_at))}
            </Muted>
            <Muted>
              {b.branch_name_snapshot} · {b.worker_name_snapshot}
            </Muted>
            <Label>
              {t(b.status === "PENDING" ? "Needs confirmation" : "Confirmed")}
            </Label>
            {b.status === "PENDING" ? <DashboardConfirm id={b.id} /> : null}
            <RowLink
              label={t("View booking")}
              onPress={() =>
                router.push({ pathname: "/booking/[id]", params: { id: b.id } })
              }
            />
          </View>
        ))}
      <RowLink
        label={t("View calendar")}
        onPress={() => router.push("/bookings")}
      />
    </Card>
  );
  return (
    <Screen
      onRefresh={refresh}
      refreshing={[branchData, ...activeQueries].some((q) => q.isRefetching)}
    >
      <SheetPresence>
        {help && (
          <Sheet title={t(help.title)} onClose={() => setHelp(null)}>
            <Label>{t(help.description)}</Label>
          </Sheet>
        )}
      </SheetPresence>
      <PageHeader
        dashboard
        title={t("Dashboard")}
        description={t(
          "A clear view of bookings, money, and service activity.",
        )}
        actions={
          <>
            <Button
              label={t("Open bookings")}
              style={{ alignSelf: "stretch" }}
              leading={<CalendarClock size={16} color="#fff" />}
              onPress={() => router.push("/bookings")}
            />
          </>
        }
      />
      <View style={{gap: 16, borderBottomWidth: 1, borderColor: colors.border, flexDirection: wideControls ? "row" : "column", alignItems: wideControls ? "flex-end" : "stretch"}}>
      <View style={wideControls ? {flex: 1, minWidth: 0} : undefined}><Tabs bordered={false}
        value={tab}
        onChange={setTab}
        items={[
          ...(billing
            ? [
                {
                  value: "overview",
                  label: t("Overview"),
                  icon: (
                    <LayoutDashboard
                      size={16}
                      color={
                        tab === "overview" ? colors.text : colors["text-subtle"]
                      }
                    />
                  ),
                },
              ]
            : []),
          {
            value: "operations",
            label: t("Operations"),
            icon: (
              <Activity
                size={16}
                color={
                  tab === "operations" ? colors.text : colors["text-subtle"]
                }
              />
            ),
          },
          {
            value: "performance",
            label: t("Team & services"),
            icon: (
              <UsersRound
                size={16}
                color={
                  tab === "performance" ? colors.text : colors["text-subtle"]
                }
              />
            ),
          },
        ]}
      /></View>
      <View style={{paddingBottom: 12, ...(wideControls ? {width: 240} : {})}}>
        <OptionPicker
          label={t("Branch")}
          value={branch}
          onChange={setBranch}
          options={[
            { value: "", label: t("All branches") },
            ...(branchData.data?.branches ?? []).map((b) => ({
              value: b.id,
              label: b.is_active ? b.name : `${b.name} (${t("Inactive")})`,
            })),
          ]}
        />
      </View></View>
      <View style={{gap: 12, ...(tab === "operations" ? {} : {borderBottomWidth: 1, borderColor: colors.border, paddingBottom: 16})}}>
        {tab === "overview" && (
          <View style={{ gap: 6 }}>
            <Label>{t("Range")}</Label>
            <View style={{ width: "100%", maxWidth: 420 }}>
                <SegmentedControl
                  label={t("Range")}
                  value={range}
                  onChange={(v) => setRange(v as DashboardAnalyticsRange)}
                  options={[
                    { value: "week", label: t("Week") },
                    { value: "month", label: t("Month") },
                    { value: "lifetime", label: t("Lifetime") },
                    { value: "custom", label: t("Custom") },
                  ]}
                />
            </View>
          </View>
        )}
        {tab === "performance" && (
          <View style={{ gap: 6 }}>
            <Label>{t("Range")}</Label>
            <SegmentedControl
              label={t("Range")}
              value={period}
              onChange={setPeriod}
              options={[
                { value: "week", label: t("Week") },
                { value: "month", label: t("Month") },
                { value: "custom", label: t("Custom") },
              ]}
            />
          </View>
        )}
        {tab === "overview" && (analytics.data?.currencies.length ?? 0) > 1 && (
          <OptionPicker
            label={t("Currency")}
            value={selected?.currency ?? ""}
            onChange={setCurrency}
            options={analytics.data!.currencies.map((c) => ({
              value: c.currency,
              label: c.currency,
            }))}
          />
        )}
      </View>
      {branchData.error && (
        <Label accessibilityRole="alert">
          {errorText(branchData.error, t("Unable to load. Try again."))}
        </Label>
      )}
      {custom && (
        <ResponsiveGrid max={2} minWidth={320}>
          <DateField label={t("From")} value={from} onChange={setFrom} />
          <DateField label={t("To")} value={to} onChange={setTo} />
        </ResponsiveGrid>
      )}
      <TabPanel
        value={`${tab}:${valid ? (failed ? "error" : loading ? "loading" : "ready") : "invalid"}`}
      >
        <View style={{ gap: 20 }}>
          {!valid ? (
            <Label accessibilityRole="alert">
              {t("Choose a date range of up to one year.")}
            </Label>
          ) : failed ? (
            <Card>
              <Label accessibilityRole="alert">
                {errorText(failed, t("Unable to load. Try again."))}
              </Label>
              <Button label={t("Try again")} onPress={refresh} />
            </Card>
          ) : loading ? (
            <LoadingState />
          ) : (
            <>
              {tab === "overview" && (
                <>
                  <>
                    {(selected?.totals.unreconciled_stripe_count ?? 0) > 0 && (
                      <Card>
                        <Label>
                          {t("Some Stripe payments are still updating")}
                        </Label>
                        <Muted>
                          {t(
                            "{{count}} payments will appear in business earnings after Stripe finishes processing.",
                            {
                              count:
                                selected?.totals.unreconciled_stripe_count ?? 0,
                            },
                          )}
                        </Muted>
                      </Card>
                    )}
                    {(selected?.totals.untracked_external_fee_count ?? 0) >
                      0 && (
                      <Card>
                        <Label>{t("Some processing fees are unknown")}</Label>
                        <Muted>
                          {t(
                            "{{count}} manually recorded payment(s) use their recorded amounts because no processing fee was entered.",
                            {
                              count:
                                selected?.totals.untracked_external_fee_count ??
                                0,
                            },
                          )}
                        </Muted>
                      </Card>
                    )}
                    {(selected?.totals.net_settlement_adjustment_cents ?? 0) !==
                      0 && (
                      <Card>
                        <Label>
                          {t("Settlement and ledger components differ")}
                        </Label>
                        <Muted>
                          {t(
                            "{{amount}} is shown only in total net proceeds because Stripe's settled gross differs from the recorded service, tip, tax, and fee components.",
                            {
                              amount: money(
                                selected?.totals
                                  .net_settlement_adjustment_cents ?? 0,
                              ),
                            },
                          )}
                        </Muted>
                      </Card>
                    )}
                    {(selected?.totals.dispute_adjustments_cents ?? 0) !==
                      0 && (
                      <Card>
                        <Label>
                          {t("Stripe dispute activity is included")}
                        </Label>
                        <Muted>
                          {t(
                            "Business earnings include {{amount}} of dispute withdrawals, fees, and reinstatements during this period.",
                            {
                              amount: money(
                                selected?.totals.dispute_adjustments_cents ?? 0,
                              ),
                            },
                          )}
                        </Muted>
                      </Card>
                    )}
                    <ResponsiveGrid>
                      {metric(
                        "Booked appointment value",
                        money(selected?.totals.expected_cents ?? 0),
                        "Value of non-cancelled appointments scheduled in this range. This follows appointment dates, not payment dates.",
                      )}
                      {metric(
                        "Customer payments",
                        money(selected?.totals.customer_payments_cents ?? 0),
                        "Total paid before refunds and fees",
                      )}
                      {metric(
                        "Business earnings",
                        money(
                          selected?.totals.net_business_proceeds_cents ?? 0,
                        ),
                        "What the business retains from customer payments after refunds, worker tips, taxes, and known payment fees. This is not profit; payroll and operating costs are not deducted.",
                      )}
                      {metric(
                        "Refunds sent",
                        money(selected?.totals.refunded_cents ?? 0),
                        "Returned to customers",
                      )}
                      {metric(
                        "Payment fees",
                        money(
                          (selected?.totals.stripe_processing_fees_cents ?? 0) +
                            (selected?.totals.external_processing_fees_cents ??
                              0),
                        ),
                        "Deducted by payment processors",
                      )}
                      {metric(
                        "Worker tips",
                        money(selected?.totals.net_tip_proceeds_cents ?? 0),
                        "Tips collected for workers after refunds and their proportionally allocated share of known processing fees. This is money earmarked for workers, not proof of a payroll payout.",
                      )}
                    </ResponsiveGrid>
                    <Card style={{ borderRadius: 8, padding: 0 }}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded: breakdown }}
                        onPress={() => setBreakdown(!breakdown)}
                        style={{
                          paddingHorizontal: 20,
                          paddingVertical: 16,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        <View style={{ flex: 1, gap: 4 }}>
                          <Label style={{ fontFamily: fonts.semibold }}>
                            {t("Financial breakdown")}
                          </Label>
                          <Muted style={{ fontSize: 12, lineHeight: 16 }}>
                            {t(
                              "Stripe balances, tax, fees, and payment methods",
                            )}
                          </Muted>
                        </View>
                        <ChevronDown
                          size={16}
                          color={colors["text-muted"]}
                          style={{
                            transform: [
                              { rotate: breakdown ? "180deg" : "0deg" },
                            ],
                          }}
                        />
                      </Pressable>
                      {breakdown && (
                        <View
                          style={{
                            paddingHorizontal: 20,
                            paddingBottom: 12,
                            borderTopWidth: 1,
                            borderColor: colors.border,
                          }}
                        >
                          {(
                            [
                              [
                                "Available in Stripe",
                                selected?.totals
                                  .available_stripe_proceeds_cents ?? 0,
                              ],
                              [
                                "Pending in Stripe",
                                selected?.totals.pending_net_proceeds_cents ??
                                  0,
                              ],
                              [
                                "Taxes collected",
                                selected?.totals.net_tax_cents ?? 0,
                              ],
                              [
                                "Dation fees",
                                -(selected?.totals.platform_fees_cents ?? 0),
                              ],
                              [
                                "External processing fees",
                                -(
                                  selected?.totals
                                    .external_processing_fees_cents ?? 0
                                ),
                              ],
                            ] as const
                          ).map(([label, n]) => (
                            <Label key={label}>
                              {t(label)}: {money(n)}
                            </Label>
                          ))}
                          {(selected?.payment_methods ?? []).map((m) => (
                            <Label key={m.method}>
                              {t(
                                m.method === "CASH"
                                  ? "Cash"
                                  : m.method === "CARD"
                                    ? "Card"
                                    : "Other",
                              )}
                              : {money(m.net_cents)}
                            </Label>
                          ))}
                        </View>
                      )}
                    </Card>
                  </>
                  <ResponsiveGrid minWidth={460} max={2}>
                    <Card>
                      {heading("Appointments and payment activity")}
                      <Muted>
                        {t(
                          "{{range}} — appointment value follows visit dates; payments, refunds, and earnings follow transaction dates.",
                          {
                            range:
                              analytics.data?.start_date &&
                              analytics.data.end_date
                                ? [analytics.data.start_date, analytics.data.end_date].map(value => new Intl.DateTimeFormat(locale, {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"}).format(new Date(value + "T12:00:00Z"))).join(" – ")
                                : t("Lifetime"),
                          },
                        )}
                      </Muted>
                      <IncomeTrendChart
                        key={`${branch}:${range}:${from}:${to}:${selected?.currency}`}
                        series={selected?.series ?? []}
                        currency={selected?.currency ?? "USD"}
                        granularity={analytics.data?.granularity ?? "day"}
                      />
                    </Card>
                    <Card>
                      {heading("Service mix")}
                      <Muted>
                        {t("Share of non-cancelled bookings by service.")}
                      </Muted>
                      <ServiceMixChart
                        services={analytics.data?.services ?? []}
                      />
                    </Card>
                  </ResponsiveGrid>
                  {upcoming}
                </>
              )}
              {tab === "operations" && (
                <>
                  {heading("Today’s booking status")}
                  <Muted>{t("Each branch uses its own local date.")}</Muted>
                  <ResponsiveGrid>
                    {Object.entries(today.data?.status_counts ?? {}).map(
                      ([status, n]) => (
                        <View key={status}>{metric(status, String(n))}</View>
                      ),
                    )}
                    {metric(
                      "Booked value today",
                      values(today.data?.booked_value_by_currency ?? []),
                    )}
                  </ResponsiveGrid>
                  {upcoming}
                  <Card>
                    {heading("Cancellations & no-shows")}
                    <Muted>{t("Rolling 30-day operational impact.")}</Muted>
                    <Label>
                      {t("Cancelled")}:{" "}
                      {summary.data?.cancellations.cancelled_count ?? 0}
                    </Label>
                    <Label>
                      {t("No-shows")}:{" "}
                      {summary.data?.cancellations.no_show_count ?? 0}
                    </Label>
                    <Label>
                      {t("Fees waived")}:{" "}
                      {summary.data?.cancellations.waived_count ?? 0}
                    </Label>
                    <Label>
                      {t("Recorded cancellation fees")}:{" "}
                      {values(
                        summary.data?.cancellations.recorded_fee_by_currency ??
                          [],
                      )}
                    </Label>
                  </Card>
                </>
              )}
              {tab === "performance" && (
                <>
                  <ResponsiveGrid>
                    {metric(
                      "Booked value",
                      values(
                        summary.data?.current.booked_value_by_currency ?? [],
                      ),
                    )}
                    {metric(
                      "Completed value",
                      values(
                        summary.data?.current.completed_value_by_currency ?? [],
                      ),
                    )}
                    {metric(
                      "Bookings",
                      String(summary.data?.current.booking_count ?? 0),
                    )}
                    {metric(
                      "Average ticket",
                      values(
                        summary.data?.current.average_ticket_by_currency ?? [],
                      ),
                    )}
                  </ResponsiveGrid>
                  {summary.data ? (
                    <Card>
                      <Label>{t("Compared with previous period")}</Label>
                      <Muted>
                        {t("Bookings")}:{" "}
                        {summary.data.changes.booking_count_percent == null
                          ? t("No previous data")
                          : `${summary.data.changes.booking_count_percent > 0 ? "+" : ""}${summary.data.changes.booking_count_percent.toFixed(1)}%`}{" "}
                        · {summary.data.previous.booking_count} →{" "}
                        {summary.data.current.booking_count}
                      </Muted>
                      <Muted>
                        {t("Completed")}:{" "}
                        {summary.data.changes.completed_count_percent == null
                          ? t("No previous data")
                          : `${summary.data.changes.completed_count_percent > 0 ? "+" : ""}${summary.data.changes.completed_count_percent.toFixed(1)}%`}{" "}
                        · {summary.data.previous.completed_count} →{" "}
                        {summary.data.current.completed_count}
                      </Muted>
                      {summary.data.changes.booked_value_percent_by_currency.map(
                        (r) => (
                          <Muted key={r.currency}>
                            {t("Booked value")} ({r.currency}):{" "}
                            {r.percent == null
                              ? t("No previous data")
                              : `${r.percent > 0 ? "+" : ""}${r.percent.toFixed(1)}%`}
                          </Muted>
                        ),
                      )}
                    </Card>
                  ) : null}
                  <ResponsiveGrid max={2} minWidth={380}>
                    <Card>
                      {heading("Worker utilization")}
                      <Muted>
                        {t(
                          "Booked service minutes compared with effective schedules.",
                        )}
                      </Muted>
                      {!utilization.data?.workers.length && (
                        <Muted>{t("No scheduled workers")}</Muted>
                      )}
                      {utilization.data?.workers.map((w) => (
                        <View
                          key={w.worker_id}
                          style={{ gap: 8, paddingVertical: 8 }}
                        >
                          <Label>{w.worker_name}</Label>
                          <Muted>
                            {w.booked_minutes} / {w.scheduled_minutes}{" "}
                            {t("minutes")} ·{" "}
                            {w.utilization_percent == null
                              ? t("N/A")
                              : `${w.utilization_percent}%`}
                          </Muted>
                          <View
                            style={{
                              height: 6,
                              borderRadius: 3,
                              backgroundColor: colors["surface-soft"],
                            }}
                          >
                            <View
                              style={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: colors.brand,
                                width: `${Math.min(100, Math.max(0, w.utilization_percent ?? 0))}%`,
                              }}
                            />
                          </View>
                        </View>
                      ))}
                    </Card>
                    <Card>
                      {heading("Top services")}
                      {!services.data?.services.length && (
                        <Muted>{t("No service activity")}</Muted>
                      )}
                      {services.data?.services.map((s, i) => (
                        <View
                          key={s.service_id}
                          style={{ gap: 6, paddingVertical: 8 }}
                        >
                          <Label>
                            {i + 1}. {s.service_name}
                          </Label>
                          <Muted>
                            {t("{{count}} bookings", {
                              count: s.booking_count,
                            })}{" "}
                            · {s.completed_count} {t("Completed")}
                          </Muted>
                          <Label>{values(s.booked_value_by_currency)}</Label>
                        </View>
                      ))}
                    </Card>
                  </ResponsiveGrid>
                </>
              )}
            </>
          )}
        </View>
      </TabPanel>
    </Screen>
  );
}
