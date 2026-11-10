import { View, Pressable } from "react-native";
import { PageBackLink } from "../../components/PageBackLink";
import { ClassActions } from "../../components/ClassManagement";
import { LoadingState } from "../../components/LoadingState";
import { PageHeader, ErrorState } from "../../components/PageElements";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Label, Muted } from "../../components/ui";
import { api, errorText, useSession } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import { useTheme } from "../../design/theme";
import type { ClassSessionDetail } from "../../types/class-session.types";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <ClassDetail key={id} id={id} />
    </OrganizationGate>
  );
}
function ClassDetail({ id }: { id: string }) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme();
  const billing = permits(org, ["VIEW_BILLING"]);
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "class", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<ClassSessionDetail>(
          `/orgs/${org.id}/class-sessions/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
  });
  const status = (q.error as { response?: { status?: number } } | null)?.response?.status;
  const session = status === 401 || status === 403 || status === 404 ? undefined : q.data;
  return (
    <Screen
      maxWidth={768}
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching}
    >
      <PageBackLink href="/classes" label="Classes" />
      <PageHeader
        title={session?.service_name_snapshot ?? t("Class roster")}
        description={
          session
            ? `${new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: session.branch.timezone }).format(new Date(session.starts_at))} · ${session.branch.name}`
            : undefined
        }
      />
      {q.error ? <ErrorState message={errorText(q.error, t("Roster could not be loaded"))} onRetry={() => void q.refetch()} /> : null}
      {q.isPending ? <LoadingState /> : session ? (
        <>
          <ClassActions session={session} inlineSettings disabled={!!q.error} onRetry={() => void q.refetch()} />
          <View style={{ gap: 12 }}>
            {session.bookings.length ? (
              <View
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  overflow: "hidden",
                  backgroundColor: colors.surface,
                }}
              >
                {session.bookings.map((attendee, index) => {
                  const noPaymentDue = attendee.total_cents === 0 && (attendee.paid_cents ?? 0) === 0 && !attendee.class_enrollment_id && (!attendee.payment_status || attendee.payment_status.toUpperCase() === "UNPAID");
                  const due = Math.max(
                    0,
                    (attendee.total_cents ?? 0) -
                      (attendee.paid_cents ?? 0) -
                      (attendee.class_coverage_cents ?? 0),
                  );
                  return (
                    <Pressable
                      key={attendee.id}
                      accessibilityRole="button"
                      onPress={() =>
                        router.push({
                          pathname: "/booking/[id]",
                          params: { id: attendee.id },
                        })
                      }
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderTopWidth: index ? 1 : 0,
                        borderColor: colors.border,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <View style={{ flex: 1, gap: 4 }}>
                        <Label style={{ fontWeight: "600" }}>
                          {attendee.customer_name_snapshot}
                        </Label>
                        <Muted style={{ fontSize: 12 }}>
                          {t(attendee.status.toLowerCase().replace(/_/g, " "))}
                          {attendee.class_enrollment &&
                          ["PAUSED", "PAST_DUE"].includes(
                            attendee.class_enrollment.status,
                          )
                            ? ` · ${t("On hold until enrollment is active")}`
                            : ""}
                          {billing && !noPaymentDue
                            ? ` · ${t(attendee.class_enrollment_id ? "covered by enrollment" : (attendee.payment_status ?? "unpaid").toLowerCase().replace(/_/g, " "))}`
                            : ""}
                        </Muted>
                      </View>
                      {billing ? (
                        <Label
                          style={{
                            fontSize: 14,
                            fontWeight: "600",
                            maxWidth: "40%",
                          }}
                        >
                          {due
                            ? t("{{amount}} due", {
                                amount: new Intl.NumberFormat(locale, {
                                  style: "currency",
                                  currency: session.currency,
                                }).format(due / 100),
                              })
                            : t(
                                attendee.class_enrollment_id
                                  ? "Covered"
                                  : noPaymentDue ? "No payment due" : "Paid",
                              )}
                        </Label>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View
                style={{
                  padding: 24,
                  borderWidth: 1,
                  borderStyle: "dashed",
                  borderColor: colors.border,
                  borderRadius: 12,
                }}
              >
                <Muted style={{ fontSize: 14, textAlign: "center" }}>
                  {t("No attendees have reserved this session yet.")}
                </Muted>
              </View>
            )}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
