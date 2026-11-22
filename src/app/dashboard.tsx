import { requestLeave } from "../lib/unsavedChanges";
import { SheetPresence } from "../components/SheetPresence";
import { SegmentedControl } from "../components/SegmentedControl";
import { DashboardConfirm } from "../components/DashboardConfirm";
import { LoadingState } from "../components/LoadingState";
import { Pressable, View, useWindowDimensions } from "react-native";
import {
  AlertTriangle,
  CalendarClock,
  ArrowRight,
  XCircle,
  UserX,
  UserRoundCheck,
  Scissors,
  Clock3,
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
  const widePanels = width >= 1280 * Math.max(1, fontScale);
  const [upcomingWidth, setUpcomingWidth] = useState(0);
  const wideUpcoming = upcomingWidth >= 640 * Math.max(1, fontScale);
  const [range, setRange] = useState<DashboardAnalyticsRange>("month");
  const [period, setPeriod] = useState("week");
  const [performanceFrom, setPerformanceFrom] = useState("");
  const [performanceTo, setPerformanceTo] = useState("");
  const performanceCustom = Boolean(performanceFrom && performanceTo);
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
      : tab === "performance" && performanceCustom;
  const valid = !custom || (tab === "performance" ? validDashboardDates(performanceFrom, performanceTo) : validDashboardDates(from, to));
  const base = { branch_id: branch || undefined };
  const periodParams = {
    ...base,
    period: period === "month" ? "month" : "week",
    ...(performanceCustom ? { from_date: performanceFrom, to_date: performanceTo } : {}),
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
  const metric = (label: string, value: string, detail?: string, description = detail) => {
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
      "Booked appointment value": t(analytics.data?.booking_count === 1 ? "{{count}} scheduled appointment" : "{{count}} scheduled appointments", {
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
              onPress={() => setHelp({ title: label, description: description! })}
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
  const financialRow = (label: string, value: string, muted: boolean) => (
    <View key={label} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.border }}>
      <Label style={{ flexGrow: 1, flexShrink: 1, flexBasis: 160, fontSize: 12, color: colors["text-muted"] }}>{label}</Label>
      <Label style={{ flexShrink: 1, fontSize: 14, fontFamily: fonts.medium, textAlign: "right", color: muted ? colors["text-subtle"] : colors.text }}>{value}</Label>
    </View>
  );
  const compactMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60), remainder = minutes % 60;
    return hours === 0 ? `${remainder}m` : remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
  };
  const performanceRange = summary.data?.ranges?.[0];
  const shortDate = (value: string) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
  const performanceLabel = performanceRange ? `${shortDate(performanceRange.start_date)} – ${shortDate(performanceRange.end_date)}` : t(period === "month" ? "Month" : "Week");
  const performanceCurrency = summary.data?.current.booked_value_by_currency[0]?.currency ?? "USD";
  const upcoming = (
    <View onLayout={(e) => setUpcomingWidth(e.nativeEvent.layout.width)}><Card>
      <View style={{ flexDirection: wideUpcoming ? "row" : "column", gap: 12, alignItems: wideUpcoming ? "center" : "flex-start" }}>
        <View style={{ flex: wideUpcoming ? 1 : undefined, gap: 8 }}>
          {heading("Upcoming appointments")}
          <Muted>{t("The next pending and confirmed bookings across the selected branches.")}</Muted>
        </View>
        <Button variant="ghost" size="sm" label={t("View calendar")} onPress={() => requestLeave(() => router.replace("/bookings"))} />
      </View>
      {!today.data?.upcoming.length && (
        <View style={{ gap: 8, paddingVertical: 32, alignItems: "center" }}>
          <CalendarClock size={24} color={colors["text-muted"]} />
          <Label style={{ fontWeight: "600", textAlign: "center" }}>{t("No upcoming appointments")}</Label>
          <Muted style={{ textAlign: "center" }}>{t("New bookings will appear here.")}</Muted>
        </View>
      )}
      {today.data?.upcoming.slice(0, tab === "overview" ? 5 : undefined).map((b) => (
        <View key={b.id} style={{ paddingVertical: 16, gap: 12, borderTopWidth: 1, borderColor: colors.border, flexDirection: wideUpcoming ? "row" : "column", alignItems: wideUpcoming ? "center" : "stretch" }}>
          <View style={{ gap: 4, flex: wideUpcoming ? 0.8 : undefined }}>
            <Label style={{ fontSize: 14, fontFamily: fonts.semibold }}>
              {new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: b.branch_timezone_snapshot }).format(new Date(b.starts_at))}
            </Label>
            <Muted style={{ fontSize: 12 }}>{b.branch_name_snapshot}</Muted>
          </View>
          <View style={{ gap: 4, flex: wideUpcoming ? 1 : undefined }}>
            <Label style={{ fontSize: 14, fontWeight: "500" }}>{b.customer_name_snapshot}</Label>
            <Muted style={{ fontSize: 12 }}>{b.service_name_snapshot}</Muted>
          </View>
          <View style={{ gap: 4, flex: wideUpcoming ? 0.8 : undefined }}>
            <Label style={{ fontSize: 14 }}>{b.worker_name_snapshot}</Label>
            <Label style={{ fontSize: 12, fontWeight: "500", color: b.status === "PENDING" ? colors.warning : colors.success }}>
              {t(b.status === "PENDING" ? "Needs confirmation" : "Confirmed")}
            </Label>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {b.status === "PENDING" ? <DashboardConfirm id={b.id} /> : null}
            <Button label="" accessibilityLabel={t("Booking details")} variant="ghost" size="sm" leading={<ArrowRight size={16} color={colors["text-muted"]} />} onPress={() => router.push({ pathname: "/booking/[id]", params: { id: b.id } })} />
          </View>
        </View>
      ))}
    </Card></View>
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
      {wideControls ? (
      <PageHeader
        dashboard
        title={t("Dashboard")}
        description={t(
          "A clear view of bookings, money, and service activity.",
        )}
        actions={
          <>
            <Button
              label={t("Go to Bookings")}
              style={{ alignSelf: "stretch", width: wideControls ? undefined : "100%" }}
              leading={<CalendarClock size={16} color="#fff" />}
              onPress={() => requestLeave(() => router.replace("/bookings"))}
            />
          </>
        }
      />
      ) : (
        <View style={{ alignItems: "flex-end" }}>
          <Button secondary label={t("Bookings")}
            leading={<CalendarClock size={16} color={colors.text} />}
            onPress={() => requestLeave(() => router.replace("/bookings"))}
            style={{ maxWidth: "100%" }} />
        </View>
      )}
      <View>
      <View style={wideControls ? {flex: 1, minWidth: 0} : undefined}><Tabs compact={width<640} bordered={false}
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
            label: t("Performance"),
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
      </View>
      <View style={{ gap: 16, paddingBottom: 16, borderBottomWidth: 1, borderColor: colors.border, flexDirection: wideControls ? "row" : "column", flexWrap: "wrap", alignItems: wideControls ? "flex-end" : "stretch" }}>
      <View style={{width: wideControls ? 240 : "100%"}}>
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
      </View>
        {tab === "overview" && (
          <View style={{ gap: 6, flexGrow: wideControls ? 1 : 0, minWidth: wideControls ? 320 : undefined }}>
            <Label>{t("Range")}</Label>
            <View style={{ width: "100%", maxWidth: 560 * Math.max(1, fontScale) }}>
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
        {tab === "overview" && custom && (
          <View style={{ flexDirection: wideControls ? "row" : "column", flexWrap: "wrap", gap: 16, width: wideControls ? undefined : "100%" }}>
            <View style={{width: wideControls ? 220 : "100%"}}><DateField label={t("From")} value={from} onChange={setFrom} maximumDate={to ? new Date(`${to}T00:00:00`) : undefined} /></View>
            <View style={{width: wideControls ? 220 : "100%"}}><DateField label={t("To")} value={to} onChange={setTo} minimumDate={from ? new Date(`${from}T00:00:00`) : undefined} /></View>
          </View>
        )}
        {tab === "performance" && (
          <View style={{ flexDirection: wideControls ? "row" : "column", flexWrap: "wrap", gap: 16, alignItems: wideControls ? "flex-end" : "stretch", width: wideControls ? undefined : "100%", flexBasis: wideControls ? 480 : undefined, flexGrow: 1, flexShrink: 1, minWidth: 0 }}>
            <View style={{ gap: 6, width: wideControls ? 240 : "100%" }}>
              <Label>{t("Preset")}</Label>
              <SegmentedControl label={t("Performance period")} value={performanceCustom ? "" : period}
                onChange={(value) => { setPeriod(value); setPerformanceFrom(""); setPerformanceTo(""); }}
                options={[{ value: "week", label: t("Week") }, { value: "month", label: t("Month") }]} />
            </View>
            <View style={{ width: wideControls ? 220 : "100%" }}><DateField label={t("From")} placeholder={t("Start date")} value={performanceFrom}
              maximumDate={performanceTo ? new Date(`${performanceTo}T00:00:00`) : undefined}
              onChange={(value) => { setPerformanceFrom(value); if (!performanceTo) setPerformanceTo(value); }} /></View>
            <View style={{ width: wideControls ? 220 : "100%" }}><DateField label={t("To")} placeholder={t("End date")} value={performanceTo}
              minimumDate={performanceFrom ? new Date(`${performanceFrom}T00:00:00`) : undefined}
              onChange={(value) => { setPerformanceTo(value); if (!performanceFrom) setPerformanceFrom(value); }} /></View>
            {performanceCustom ? <Button variant="ghost" label={t("Use preset range")} onPress={() => { setPerformanceFrom(""); setPerformanceTo(""); }} /> : null}
          </View>
        )}
        {tab === "overview" && (analytics.data?.currencies.length ?? 0) > 1 && (
          <View style={{width: wideControls ? 144 : "100%"}}><OptionPicker
            label={t("Currency")}
            value={selected?.currency ?? ""}
            onChange={setCurrency}
            options={analytics.data!.currencies.map((c) => ({
              value: c.currency,
              label: c.currency,
            }))}
          /></View>
        )}
      </View>
      {branchData.error && !failed && (
        <Label accessibilityRole="alert">
          {errorText(branchData.error, t("Unable to load. Try again."))}
        </Label>
      )}
      {tab==="overview" && !branchData.isPending && !branchData.error && branchData.data?.branches.length===0 && permits(org,["VIEW_BRANCHES","CREATE_BRANCH"]) ? <Card><Label>{t("Add your first branch")}</Label><Muted>{t("Create a branch to start adding services, staff and bookable times.")}</Muted><Button label={t("Add first branch")} onPress={()=>router.push("/branch/new")} /></Card> : null}
      <TabPanel
        value={`${tab}:${valid ? (failed ? "error" : loading ? "loading" : "ready") : "invalid"}`}
      >
        <View style={{ gap: 20 }}>
          {!valid ? (
            <Label accessibilityRole="alert">
              {t("Choose a date range of up to one year.")}
            </Label>
          ) : failed ? (
            <Card style={{ alignItems: "center", borderColor: colors.danger, backgroundColor: colors["danger-subtle"], paddingVertical: 32 }}>
              <AlertTriangle size={24} color={colors.danger} />
              <Label accessibilityRole="alert" style={{ textAlign: "center", fontFamily: fonts.semibold }}>
                {t("Dashboard data couldn't be loaded")}
              </Label>
              <Muted style={{ textAlign: "center" }}>{t("Check your connection and try again.")}</Muted>
              <Button secondary label={t("Try again")} onPress={refresh} />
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
                          {t("Disputes already reflected in business earnings")}
                        </Label>
                        <Muted>
                          {t(
                            (selected?.totals.dispute_adjustments_cents ?? 0) < 0 ? "Business earnings shown below already have {{amount}} deducted for net dispute activity this period. This includes withdrawals, fees and any funds returned. Do not subtract this amount again." : "Business earnings shown below already include {{amount}} added back from net dispute activity this period. This includes funds returned, withdrawals and fees. Do not add this amount again.",
                            {
                              amount: money(
                                Math.abs(selected?.totals.dispute_adjustments_cents ?? 0),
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
                        "Successful customer payments recorded in this range, before refunds. This includes service value, tips, tax, and any customer-paid platform fee.",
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
                        "Successful refunds issued in this range, including refunded service value, tips, tax, and customer-paid fees.",
                      )}
                      {metric(
                        "Payment fees",
                        money(
                          (selected?.totals.stripe_processing_fees_cents ?? 0) +
                            (selected?.totals.external_processing_fees_cents ??
                              0),
                        ),
                        "Deducted by payment processors",
                        "Known Stripe and external processing fees. Manually recorded payments without an entered fee cannot be deducted.",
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
                          <ResponsiveGrid max={2} minWidth={320}>
                            <View>
                              {([
                                ["Available in Stripe", selected?.totals.available_stripe_proceeds_cents ?? 0],
                                ["Pending in Stripe", selected?.totals.pending_net_proceeds_cents ?? 0],
                                ["Taxes collected", selected?.totals.net_tax_cents ?? 0],
                                ["Dation fees", -(selected?.totals.platform_fees_cents ?? 0)],
                                ["External processing fees", -(selected?.totals.external_processing_fees_cents ?? 0)],
                              ] as const).map(([label, amount]) => financialRow(t(label), money(amount === 0 ? 0 : amount), amount === 0))}
                            </View>
                            <View>
                              {(selected?.payment_methods ?? []).map(method => financialRow(
                                t("{{method}} payments", { method: t(method.method === "CASH" ? "Cash" : method.method === "CARD" ? "Card" : "Other") }),
                                money(method.net_cents), method.net_cents === 0,
                              ))}
                              {financialRow(t("Unreconciled Stripe transactions"), String(selected?.totals.unreconciled_stripe_count ?? 0), !selected?.totals.unreconciled_stripe_count)}
                            </View>
                          </ResponsiveGrid>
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
                  <Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
                    <View style={{ padding: 20, gap: 4, borderBottomWidth: 1, borderColor: colors.border }}>
                    {heading("Today’s booking status")}
                    <Muted>{t("Each branch uses its own local date.")}</Muted>
                    </View>
                    <ResponsiveGrid minWidth={150} max={widePanels ? 6 : 3} dividers={colors.border}>
                      {([
                        ["PENDING", "Pending", "warning", "Created bookings that still need staff confirmation."],
                        ["CONFIRMED", "Confirmed", "info", "Accepted bookings that have not started yet."],
                        ["IN_PROGRESS", "In progress", "brand", "Appointments currently being performed."],
                        ["COMPLETED", "Completed", "success", "Appointments marked finished by staff."],
                        ["CANCELLED", "Cancelled", "danger", "Appointments cancelled by the customer or business."],
                        ["NO_SHOW", "No show", "text-subtle", "Confirmed customers who did not attend."],
                      ] as const).map(([status, label, tone, description]) => (
                        <View key={status} style={{ paddingVertical: 12, paddingHorizontal: 16, gap: 8 }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors[tone] }} />
                            <Muted style={{ fontSize: 12, flex: 1 }}>{t(label)}</Muted>
                            <Pressable accessibilityRole="button" accessibilityLabel={`${t("More information")}: ${t(label)}`} hitSlop={8} onPress={() => setHelp({ title: label, description })} style={{ minWidth: 28, minHeight: 28, alignItems: "center", justifyContent: "center" }}>
                              <CircleHelp size={16} color={colors["text-subtle"]} />
                            </Pressable>
                          </View>
                          <Label style={{ fontSize: 20, fontFamily: fonts.semibold }}>{today.data?.status_counts[status] ?? 0}</Label>
                        </View>
                      ))}
                    </ResponsiveGrid>
                    <View style={{ paddingVertical: 16, paddingHorizontal: 20, borderTopWidth: 1, borderColor: colors.border, flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                      <Muted style={{ fontSize: 12 }}>{t("Booked value today")}</Muted>
                      <Label style={{ fontSize: 20, fontFamily: fonts.semibold }}>{today.data?.booked_value_by_currency.length ? values(today.data.booked_value_by_currency) : money(0, "USD")}</Label>
                    </View>
                  </Card>
                  <View style={{ flexDirection: widePanels ? "row" : "column", gap: 16, alignItems: "stretch" }}>
                  <View style={{ flex: widePanels ? 1.65 : undefined, minWidth: 0 }}>{upcoming}</View>
                  <View style={{ flex: widePanels ? 0.75 : undefined, minWidth: 0 }}><Card>
                    {heading("Cancellations & no-shows")}
                    <Muted>{t("Rolling 30-day operational impact.")}</Muted>
                    {[
                      { label: "Cancelled", Icon: XCircle, value: summary.data?.cancellations.cancelled_count ?? 0 },
                      { label: "No-shows", Icon: UserX, value: summary.data?.cancellations.no_show_count ?? 0 },
                      { label: "Fees waived", Icon: UserRoundCheck, value: summary.data?.cancellations.waived_count ?? 0 },
                    ].map(({ label, Icon, value }) => (
                      <View key={label} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
                        <View style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 8, backgroundColor: colors["surface-muted"] }}>
                          <Icon size={16} color={colors["text-muted"]} />
                        </View>
                        <Muted style={{ flex: 1, fontSize: 14 }}>{t(label)}</Muted>
                        <Label style={{ fontSize: 16, fontFamily: fonts.semibold }}>{value}</Label>
                      </View>
                    ))}
                    <View style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, gap: 4 }}>
                      <Muted style={{ fontSize: 12 }}>{t("Recorded cancellation fees")}</Muted>
                      <Label style={{ fontSize: 18, fontFamily: fonts.semibold }}>{summary.data?.cancellations.recorded_fee_by_currency.length ? values(summary.data.cancellations.recorded_fee_by_currency) : money(0, "USD")}</Label>
                    </View>
                  </Card></View>
                  </View>
                </>
              )}
              {tab === "performance" && (
                <>
                  <Card>
                    <ResponsiveGrid max={widePanels ? 4 : 2} minWidth={220}>
                      {[
                        { label: "Booked value", Icon: CircleDollarSign, description: "Value of non-cancelled bookings in {{range}}.", amounts: summary.data?.current.booked_value_by_currency ?? [], change: summary.data?.changes.booked_value_percent_by_currency.find(r => r.currency === performanceCurrency)?.percent ?? null, active: Boolean(summary.data?.current.booked_value_by_currency.length) },
                        { label: "Completed value", Icon: CheckCircle2, description: "Value of completed appointments in {{range}}.", amounts: summary.data?.current.completed_value_by_currency ?? [], change: summary.data?.changes.completed_count_percent ?? null, active: Boolean(summary.data?.current.completed_count) },
                        { label: "Bookings", Icon: CalendarCheck, description: "Non-cancelled appointments in {{range}}.", value: String(summary.data?.current.booking_count ?? 0), change: summary.data?.changes.booking_count_percent ?? null, active: Boolean(summary.data?.current.booking_count) },
                        { label: "Average ticket", Icon: Clock3, description: "Average booking value in {{range}}.", amounts: summary.data?.current.average_ticket_by_currency ?? [], detail: t("{{count}} completed", { count: summary.data?.current.completed_count ?? 0 }) },
                      ].map(({ label, Icon, description, amounts, value, change, active, detail }) => {
                        const ChangeIcon = (change ?? 0) > 0 ? TrendingUp : (change ?? 0) < 0 ? TrendingDown : ArrowRight;
                        const changeColor = (change ?? 0) > 0 ? colors.success : (change ?? 0) < 0 ? colors.danger : colors["text-subtle"];
                        return <View key={label} style={{ paddingVertical: 12, gap: 8 }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                            <Icon size={16} color={colors["text-muted"]} />
                            <Muted style={{ flex: 1, fontSize: 14 }}>{t(label)}</Muted>
                            <Pressable accessibilityRole="button" accessibilityLabel={`${t("More information")}: ${t(label)}`} hitSlop={8} onPress={() => setHelp({ title: label, description: t(description, { range: performanceLabel }) })} style={{ minWidth: 28, minHeight: 28, alignItems: "center", justifyContent: "center" }}><CircleHelp size={16} color={colors["text-subtle"]} /></Pressable>
                          </View>
                          <Label style={{ fontSize: 24, fontFamily: fonts.semibold }}>{value ?? (amounts?.length ? values(amounts) : money(0, performanceCurrency))}</Label>
                          {detail ? <Muted style={{ fontSize: 12 }}>{detail}</Muted> : change == null ? <Muted style={{ fontSize: 12 }}>{t("No prior baseline")}</Muted> : change === 0 && !active ? <Muted style={{ fontSize: 12 }}>{t("No data yet")}</Muted> : <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><ChangeIcon size={14} color={changeColor} /><Label accessibilityLabel={t("{{percent}}% vs previous", { percent: change })} style={{ fontSize: 12, color: changeColor }}>{t("{{percent}}% vs previous", { percent: Math.abs(change) })}</Label></View>}
                        </View>;
                      })}
                    </ResponsiveGrid>
                  </Card>
                  <ResponsiveGrid max={widePanels ? 2 : 1} minWidth={380}>
                    <Card>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                        <View style={{ flex: 1 }}>{heading("Worker utilization")}</View>
                        {utilization.data?.totals.utilization_percent != null && <Label style={{ fontSize: 14, fontFamily: fonts.semibold }}>{utilization.data.totals.utilization_percent}%</Label>}
                      </View>
                      <Muted>{t("Booked service minutes compared with effective schedules.")}</Muted>
                      {!utilization.data?.workers.length && (
                        <View style={{ paddingVertical: 32, alignItems: "center", gap: 8 }}>
                          <UserRoundCheck size={24} color={colors["text-muted"]} />
                          <Label style={{ fontWeight: "600", textAlign: "center" }}>{t("No scheduled workers")}</Label>
                          <Muted style={{ textAlign: "center" }}>{t("Assign workers and publish schedules to calculate utilization.")}</Muted>
                        </View>
                      )}
                      {utilization.data?.workers.slice(0, 8).map((w) => (
                        <View key={w.worker_id} style={{ gap: 12, paddingVertical: 16, borderTopWidth: 1, borderColor: colors.border }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                            <View style={{ flex: 1, gap: 4 }}>
                              <Label style={{ fontSize: 14, fontWeight: "500" }}>{w.worker_name}</Label>
                              <Muted style={{ fontSize: 12 }}>{t("{{booked}} booked of {{scheduled}}", { booked: compactMinutes(w.booked_minutes), scheduled: compactMinutes(w.scheduled_minutes) })}</Muted>
                            </View>
                            <Label style={{ fontSize: 14, fontFamily: fonts.semibold }}>{w.utilization_percent == null ? t("N/A") : `${w.utilization_percent}%`}</Label>
                          </View>
                          <View style={{ height: 6, borderRadius: 3, backgroundColor: colors["surface-muted"] }}>
                            <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.brand, width: `${Math.min(100, Math.max(0, w.utilization_percent ?? 0))}%` }} />
                          </View>
                        </View>
                      ))}
                    </Card>
                    <Card>
                      {heading("Top services")}
                      <Muted>{t("Ranked by bookings in {{range}}.", { range: performanceLabel })}</Muted>
                      {!services.data?.services.length && (
                        <View style={{ paddingVertical: 32, alignItems: "center", gap: 8 }}>
                          <Scissors size={24} color={colors["text-muted"]} />
                          <Label style={{ fontWeight: "600", textAlign: "center" }}>{t("No service activity")}</Label>
                          <Muted style={{ textAlign: "center" }}>{t("Service rankings will appear after bookings are created.")}</Muted>
                        </View>
                      )}
                      {services.data?.services.map((s, i) => (
                        <View key={s.service_id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 16, borderTopWidth: 1, borderColor: colors.border }}>
                          <View style={{ minWidth: 28, minHeight: 28, padding: 4, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: colors["surface-muted"] }}><Muted style={{ fontSize: 12, fontFamily: fonts.semibold }}>{i + 1}</Muted></View>
                          <View style={{ flex: 1, gap: 4 }}>
                            <Label style={{ fontSize: 14, fontWeight: "500" }}>{s.service_name}</Label>
                            <Muted style={{ fontSize: 12 }}>{t("{{bookings}} bookings, {{completed}} completed", { bookings: s.booking_count, completed: s.completed_count })}</Muted>
                          </View>
                          <Label style={{ fontSize: 14, fontFamily: fonts.semibold, flexShrink: 1 }}>{s.booked_value_by_currency.length ? values(s.booked_value_by_currency) : money(0, performanceCurrency)}</Label>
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
