import { RefreshCw } from "lucide-react-native";
import { RecoveryChart } from "../components/RecoveryChart";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { LoadingState } from "../components/LoadingState";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { PageHeader, ErrorState } from "../components/PageElements";
import {
  WorkflowPicker,
  OptionPicker,
  type WorkflowChoice,
} from "../components/WorkflowControls";
import { api, errorText } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { useTheme, fonts } from "../design/theme";
type Report = {
  counts: { kind: string; status: string; count: number }[];
  trend: { day: string; offered: number; accepted: number }[];
  money: {
    currency: string;
    booking_value_cents: string;
    collected_cents: string;
    bookings: number;
  }[];
};
export default function Page() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_BILLING", "VIEW_BOOKINGS"]}>
      <ReportPage key={org?.id} orgId={org?.id ?? ""} />
    </OrganizationGate>
  );
}
function ReportPage({ orgId }: { orgId: string }) {
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme();
  const [days, setDays] = useState("30"),
    [branch, setBranch] = useState<WorkflowChoice | null>(null);
  const q = useQuery({
    queryKey: ["org", orgId, "recovery-report", days, branch?.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<Report>(`/orgs/${orgId}/recovery-report`, {
          params: { days, branch_id: branch?.id },
          signal,
        })
      ).data,
  });
  const counts = q.data?.counts ?? [],
    total = counts.reduce((n, x) => n + x.count, 0),
    accepted = counts
      .filter((x) => x.status === "ACCEPTED")
      .reduce((n, x) => n + x.count, 0);
  return (
    <Screen
      refreshing={q.isRefetching}
      onRefresh={() => {
        void q.refetch();
      }}
    >
      <PageHeader
        title={t("Recovery report")}
        description={t(
          "Track offer acceptance and the booking value retained through automated offers.",
        )}
        actions={
          <>
            <Button variant="outline" label={t("Refresh")} leading={<RefreshCw size={16} color={colors["text-muted"]}/>} loading={q.isFetching} onPress={()=>void q.refetch()} />
            <Button variant="outline" label={t("Cancellation recovery")} onPress={()=>router.push("/booking-recovery")} />
          </>
        }
      />
      <Card style={{padding:20}}>
        <ResponsiveFields>
          <OptionPicker
            label={t("Period")}
            value={days}
            onChange={setDays}
            options={[7, 30, 90].map((n) => ({
              value: String(n),
              label: t(`Last ${n} days`),
            }))}
          />
          <WorkflowPicker
            orgId={orgId}
            kind="branch"
            label={t("Branch")}
            placeholder={t("All branches")}
            value={branch}
            onChange={setBranch}
          />
          {branch ? (
            <Button
              variant="ghost"
              label={t("All branches")}
              onPress={() => setBranch(null)}
            />
          ) : null}
        </ResponsiveFields>
      </Card>
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : q.isPending ? (
        <LoadingState />
      ) : q.data ? (
        <>
          <ResponsiveFields columns={3}>
            {[
              [t("Offers created"), total],
              [t("Offers accepted"), accepted],
              [
                t("Acceptance rate"),
                total ? `${Math.round((accepted / total) * 100)}%` : "—",
              ],
            ].map(([label, value]) => (
              <Card key={label} style={{padding:20,gap:8}}>
                <Muted>{label}</Muted>
                <Label style={{ fontSize: 30, lineHeight: 36, fontFamily: fonts.semibold }}>
                  {value}
                </Label>
              </Card>
            ))}
          </ResponsiveFields>
          <Card>
            <Label style={{ fontFamily: fonts.semibold }}>
              {t("Offers and acceptances")}
            </Label>
            {total ? (
              <RecoveryChart series={q.data.trend} />
            ) : (
              <View style={{padding:24,borderWidth:1,borderStyle:"dashed",borderColor:colors.border,borderRadius:12,gap:8}}><Label style={{fontFamily:fonts.semibold,textAlign:"center"}}>{t("No offers in this period")}</Label><Muted style={{textAlign:"center"}}>{t("Choose a different period or branch. Results appear after waitlist or replacement offers are created.")}</Muted></View>
            )}
          </Card>
          {total > 0
            ? ["WAITLIST", "RECOVERY"].map((kind) => (
                <Card key={kind}>
                  <Label style={{ fontFamily: fonts.semibold }}>
                    {t(
                      kind === "WAITLIST"
                        ? "Waitlist offers"
                        : "Replacement offers",
                    )}
                  </Label>
                  {[
                    "ACCEPTED",
                    "OFFERED",
                    "EXPIRED",
                    "DECLINED",
                    "CANCELLED",
                  ].map((status) => (
                    <View
                      key={status}
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Muted>
                        {t(status[0] + status.slice(1).toLowerCase())}
                      </Muted>
                      <Label>
                        {counts.find(
                          (x) => x.kind === kind && x.status === status,
                        )?.count ?? 0}
                      </Label>
                    </View>
                  ))}
                </Card>
              ))
            : null}
          <Card>
            <Label style={{ fontFamily: fonts.semibold }}>
              {t("Offer-assisted booking value")}
            </Label>
            <Muted>
              {t(
                "Booking value excludes enrollment coverage and cancelled visits. Net collected includes tax but excludes tips and customer fees; settled refunds are deducted.",
              )}
            </Muted>
            {!q.data.money.length ? (
              <Muted>{t("No accepted bookings yet")}</Muted>
            ) : (
              q.data.money.map((m) => (
                <View
                  key={m.currency}
                  style={{
                    borderTopWidth: 1,
                    borderColor: colors.border,
                    paddingTop: 16,
                    gap: 8,
                  }}
                >
                  <Label>
                    {m.currency} · {m.bookings} {t("Bookings")}
                  </Label>
                  {[
                    ["Booking value", m.booking_value_cents],
                    ["Net collected on these bookings", m.collected_cents],
                  ].map(([label, value]) => (
                    <View key={label}>
                      <Muted>{t(label)}</Muted>
                      <Label>
                        {new Intl.NumberFormat(locale, {
                          style: "currency",
                          currency: m.currency,
                        }).format(Number(value) / 100)}
                      </Label>
                    </View>
                  ))}
                </View>
              ))
            )}
          </Card>
          <Muted>
            {t(
              "Cohort: offers created in the selected period. Daily chart uses UTC. Values reflect current booking and payment state, not additional revenue caused by an offer. Manual recovery is not included.",
            )}
          </Muted>
        </>
      ) : null}
    </Screen>
  );
}
