import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { RefreshCw, ArrowRight, CheckCircle2 } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { OrganizationGate } from "../components/OrganizationGate";
import { PageHeader, ErrorState } from "../components/PageElements";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { Pagination } from "../components/ListControls";
import { api, errorText } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { actionDestination } from "../lib/actionDestination";
const labels: Record<string, string> = {
  ALL: "All actions",
  REFUND: "Refund review",
  ENROLLMENT: "Payment deadlines",
  RECOVERY: "Unresolved closures",
  MESSAGE: "Failed messages",
  FOLLOW_UP: "Customer follow-up",
  ACCOUNT_LINK: "Account connections",
  WAITLIST: "Live waitlist offers",
};
const actions: Record<string, string> = {
  REFUND: "Review refund",
  ENROLLMENT: "View enrollment",
  RECOVERY: "Resolve closure",
  MESSAGE: "Review messages",
  FOLLOW_UP: "View customer",
  ACCOUNT_LINK: "View customer",
  WAITLIST: "View waitlist",
};
type Item = {
  id: string;
  kind: string;
  label: string;
  detail: string;
  due_at: string | null;
  priority: number;
  href: string;
};
export default function Page() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <Content key={org?.id} />
    </OrganizationGate>
  );
}
function Content() {
  const { width } = useWindowDimensions(),
    { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    [kind, setKind] = useState("ALL"),
    [page, setPage] = useState(1);
  const q = usePaginatedQuery({
    queryKey: [
      "org",
      org.id,
      "action-inbox",
      org.effective_permissions,
      org.branch_scope,
      kind,
      page,
    ],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: Item[];
          total: number;
          page: number;
          counts: { kind: string; count: number }[];
        }>(`/orgs/${org.id}/action-inbox`, { params: { kind, page }, signal })
      ).data,
    refetchInterval: 60000,
  }, page, setPage, ["org", org.id, "action-inbox", org.effective_permissions, org.branch_scope, kind]);
  return (
    <Screen>
      <PageHeader
        title={t("Needs attention")}
        description={t(
          "Resolve outstanding work across bookings, payments and customer follow-up.",
        )}
        actions={
          <Button
            variant="outline"
            label={t("Refresh")}
            leading={<RefreshCw size={16} color={colors["text-muted"]} />}
            loading={q.isFetching}
            onPress={() => {
              void q.refetch();
            }}
          />
        }
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Object.entries(labels)
          .filter(
            ([key]) =>
              key === "ALL" ||
              key === kind ||
              q.data?.counts.some((c) => c.kind === key),
          )
          .map(([key, label]) => (
            <Button
              key={key}
              selected={kind === key}
              variant={kind === key ? "primary" : "outline"}
              label={`${t(label)}${key !== "ALL" ? ` ${q.data?.counts.find((c) => c.kind === key)?.count ?? 0}` : ""}`}
              onPress={() => {
                setKind(key);
                setPage(1);
              }}
            />
          ))}
      </View>
      {q.isPending ? (
        <Muted>{t("Loading actions…")}</Muted>
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : !q.data.items.length ? (
        <Card style={{ padding: 40, alignItems: "center", gap: 8 }}>
          <CheckCircle2 size={24} color={colors.success} />
          <Label accessibilityRole="header" style={{ fontSize: 18, fontWeight: "600", textAlign: "center" }}>{t("No outstanding actions")}</Label>
          <Muted style={{ textAlign: "center" }}>{t("Only work you have permission to view appears here.")}</Muted>
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          {q.data.items.map((item) => {
            const destination = actionDestination(item.href);
            return (
              <Card
                key={item.id}
                style={{
                  gap: 16,
                  padding: 20,
                  flexDirection: width >= 640 ? "row" : "column",
                  alignItems: width >= 640 ? "center" : "stretch",
                }}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Muted
                    style={{
                      fontSize: 12,
                      color:
                        item.priority === 1
                          ? colors.warning
                          : colors["text-muted"],
                    }}
                  >
                    {t(labels[item.kind] ?? item.kind)}
                  </Muted>
                  <Label
                    style={{ fontWeight: "600", fontSize: 16, lineHeight: 24 }}
                  >
                    {item.label}
                  </Label>
                  <Muted>{t(item.detail)}</Muted>
                  {item.due_at ? (
                    <Muted style={{ fontSize: 12, lineHeight: 16 }}>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(item.due_at))}
                    </Muted>
                  ) : null}
                </View>
                {destination ? (
                  <Button
                    variant="outline"
                    style={{ alignSelf: width >= 640 ? "center" : "flex-start" }}
                    trailing={
                      <ArrowRight size={16} color={colors["text-muted"]} />
                    }
                    label={t(actions[item.kind] ?? "Review action")}
                    onPress={() => router.push(destination)}
                  />
                ) : (
                  <Muted>
                    {t("This action is available in the organization website.")}
                  </Muted>
                )}
              </Card>
            );
          })}
        </View>
      )}
      <Pagination
        total={q.data?.total ?? 0}
        pageSize={25}
        page={q.displayPage}
        hasMore={(q.data?.page ?? page) * 25 < (q.data?.total ?? 0)}
        busy={q.isFetching}
        onChange={q.changePage}
        onRefresh={() => {
          void q.refetch();
        }}
      />
      <Muted>
        {t(
          "Items clear when their source is resolved. Reviewing an item does not charge, refund or contact a customer.",
        )}
      </Muted>
    </Screen>
  );
}
