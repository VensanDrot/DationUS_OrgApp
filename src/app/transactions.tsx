import { isAxiosError } from "axios";
import { RelatedBookings } from "../components/RelatedBookings";
import { useState } from "react";
import { View, Pressable } from "react-native";
import { ArrowDownCircle, ArrowUpCircle, Plus, Minus } from "lucide-react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { ApiChoice, type EntityChoice } from "../components/ApiChoice";
import { StripeReconciliation } from "../components/StripeReconciliation";
import { DateField } from "../components/DateField";
import { OptionPicker } from "../components/WorkflowControls";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingState } from "../components/LoadingState";
import { PageHeader, EmptyState, ErrorState } from "../components/PageElements";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Label, Muted, Button } from "../components/ui";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import type {
  OrgTransactionsPage,
  OrgTransactionRow,
} from "../types/booking-payment.types";
export default function Page() {
  const org = useOrganization((s) => s.organization);
  const user = useSession((s) => s.user);
  return (
    <OrganizationGate permissions={["VIEW_BILLING"]}>
      <Transactions key={`${org?.id}:${user?.id}`} />
    </OrganizationGate>
  );
}
function Transactions() {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    { colors } = useTheme();
  const [branch, setBranch] = useState<EntityChoice | null>(null),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [type, setType] = useState(""),
    [status, setStatus] = useState("");
  const filters = {
    branch_id: branch?.id,
    date_from: from || undefined,
    date_to: to || undefined,
    type: type || undefined,
    settlement_status: status || undefined,
  };
  const q = useInfiniteQuery({
    queryKey: ["org", org.id, user.id, "transactions", {
      branchScope: org.branch_scope ? [...org.branch_scope].sort() : org.branch_scope,
      permissions: [...(org.effective_permissions ?? [])].sort(),
    }, filters],
    initialPageParam: 1,
    queryFn: async ({ signal, pageParam }) =>
      (
        await api.get<OrgTransactionsPage>(`/orgs/${org.id}/transactions`, {
          params: { ...filters, page: pageParam, pageSize: 30 },
          signal,
        })
      ).data,
    getNextPageParam: (last) => (last.has_more ? last.page + 1 : undefined),
  });
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const rows = accessDenied ? [] : q.data?.pages.flatMap((p) => p.items) ?? [],
    filtered = !!(branch || from || to || type || status);
  return (
    <Screen
      refreshing={q.isRefetching}
      onRefresh={() => void q.refetch()}
      onScroll={(e) => {
        const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
        if (
          contentOffset.y + layoutMeasurement.height >=
            contentSize.height - 200 &&
          q.hasNextPage &&
          !q.isFetching &&
          !q.isError
        )
          void q.fetchNextPage();
      }}
    >
      <PageHeader
        title={t("Transactions")}
        description={t(
          "Every payment and refund across all branches, in one place.",
        )}
      />
      {permits(org, ["VIEW_BILLING"], true) ? <StripeReconciliation /> : null}
      <View
        style={{
          paddingVertical: 12,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: colors.border,
        }}
      >
        <ResponsiveFields columns={5}>
          <ApiChoice
            label={t("Branch")}
            emptyLabel={t("All branches")}
            url={`/orgs/${org.id}/branches`}
            params={{ is_active: true }}
            value={branch}
            onChange={v=>setBranch(v.id ? v : null)}
          />
          <OptionPicker
            label={t("Type")}
            value={type}
            onChange={setType}
            options={[
              { value: "", label: t("All types") },
              { value: "PAYMENT", label: t("Payment") },
              { value: "REFUND", label: t("Refund") },
            ]}
          />
          <OptionPicker
            label={t("Status")}
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: t("All statuses") },
              { value: "SUCCEEDED", label: t("Succeeded") },
              { value: "PENDING", label: t("Pending") },
              { value: "FAILED", label: t("Failed") },
            ]}
          />
          <DateField placeholder={t("Any start date")} label={t("From")} value={from} onChange={setFrom} />
          <DateField placeholder={t("Any end date")} label={t("To")} value={to} onChange={setTo} />
          {filtered ? (
            <Button
              variant="ghost"
              label={t("Clear filters")}
              onPress={() => {
                setBranch(null);
                setFrom("");
                setTo("");
                setType("");
                setStatus("");
              }}
            />
          ) : null}
        </ResponsiveFields>
      </View>
      {q.isPending ? (
        <LoadingState />
      ) : q.isError ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void (q.isFetchNextPageError && !accessDenied ? q.fetchNextPage() : q.refetch())}
        />
      ) : !rows.length ? (
        <EmptyState
          title={t("No transactions match")}
          description={t(
            "Adjust the filters, or check back after your first payment.",
          )}
        />
      ) : null}
      {rows.length ? (
        <Muted style={{ fontSize: 12 }}>
          {q.data?.pages[0].total}{" "}
          {t(q.data?.pages[0].total === 1 ? "transaction" : "transactions")}
        </Muted>
      ) : null}
      <View style={{ gap: 8 }}>
        {rows.map((row) => (
          <Transaction key={row.id} row={row} />
        ))}
      </View>
      {q.isFetchingNextPage ? (
        <LoadingState />
      ) : q.hasNextPage && !accessDenied ? (
        <Button
          variant="ghost"
          label={t("Load more")}
          onPress={() => { if (!q.isError && !q.isFetching) void q.fetchNextPage(); }}
          disabled={q.isFetching || q.isError}
        />
      ) : rows.length ? (
        <Muted style={{ textAlign: "center", fontSize: 12 }}>
          {t("You've reached the end")}
        </Muted>
      ) : null}
    </Screen>
  );
}
function Transaction({ row: r }: { row: OrgTransactionRow }) {
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme(),
    org = useOrganization((s) => s.organization)!;
  const payment = r.type === "PAYMENT",
    Icon = payment ? ArrowDownCircle : ArrowUpCircle,
    money = (n: number) =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: r.currency,
      }).format(n / 100);
  const [expanded, setExpanded] = useState(false);
  const ExpandIcon = expanded ? Minus : Plus;
  const allowed = !!r.enrollment_id || permits(org, ["VIEW_BOOKINGS"]);
  return (
    <View style={{gap:8}}>
    <Pressable
      accessibilityState={r.enrollment_id ? { expanded } : undefined}
      accessibilityRole={allowed ? "button" : undefined}
      disabled={!allowed}
      onPress={() =>
        r.enrollment_id
          ? setExpanded(value => !value)
          : router.push({
              pathname: "/booking/[id]",
              params: { id: r.booking.id },
            })
      }
      style={{
        flexDirection: "row",
        gap: 12,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: payment ? "#10b9811a" : "#ef44441a",
        }}
      >
        <Icon size={17} color={payment ? "#10b981" : "#ef4444"} />
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <Label style={{ fontFamily: fonts.semibold, fontSize: 14 }}>
            {t(
              r.settlement_status === "SUCCEEDED"
                ? payment
                  ? "Customer billed"
                  : "Customer refunded"
                : payment
                  ? "Payment"
                  : "Refund",
            )}{" "}
            ·{" "}
            {money(
              r.settlement_status === "SUCCEEDED"
                ? payment
                  ? r.customer_billed_cents
                  : r.customer_refunded_cents
                : r.amount_cents + r.customer_fee_cents,
            )}
          </Label>
          <StatusBadge status={r.settlement_status} />
        </View>
        {r.tip_cents > 0 ? (
          <Muted style={{ fontSize: 12 }}>
            {t("Tip")}: {money(r.tip_cents)}
          </Muted>
        ) : null}
        <Label style={{ fontSize: 12 }}>
          {r.booking.customer_name_snapshot} · {r.booking.service_name_snapshot}
        </Label>
        <Muted style={{ fontSize: 12 }}>
          {new Date(r.created_at).toLocaleString(locale, {
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          · {r.booking.branch_name_snapshot} · {t(r.channel)}
          {r.method ? ` · ${t(r.method)}` : ""}
          {r.recorded_by_name ? ` · ${r.recorded_by_name}` : ""}
        </Muted>
        {r.settlement_status === "SUCCEEDED" ? (
          <Muted style={{ fontSize: 12 }}>
            {r.external_processing_fee_untracked
              ? t("Recorded amount; external processing fee unknown")
              : r.provider === "STRIPE" && !r.settlement_reconciled
                ? t("Stripe balance net is reconciling")
                : `${t(r.provider === "STRIPE" ? "Stripe balance net" : "Recorded net")} · ${money(r.net_proceeds_cents)}${r.processing_fee_cents ? ` · ${t("Processing fees")} ${money(r.processing_fee_cents)}` : ""}${r.platform_fee_cents ? ` · ${t("Dation fees")} ${money(r.platform_fee_cents)}` : ""}`}
          </Muted>
        ) : null}
        {r.reason ? <Label style={{ fontSize: 13 }}>{r.reason}</Label> : null}
      </View>
      {r.enrollment_id ? <ExpandIcon size={18} color={colors["text-muted"]}/> : null}
    </Pressable>
    {r.enrollment_id && expanded ? <RelatedBookings key={r.enrollment_id} enrollmentId={r.enrollment_id} variant="associated"/> : null}
    </View>
  );
}
