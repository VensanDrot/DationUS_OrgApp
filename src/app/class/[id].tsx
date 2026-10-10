import { View, Pressable } from "react-native";
import { PageBackLink } from "../../components/PageBackLink";
import { ClassActions } from "../../components/ClassManagement";
import { StatusBadge } from "../../components/StatusBadge";
import { LoadingState } from "../../components/LoadingState";
import { PageHeader, ErrorState } from "../../components/PageElements";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Card, Label, Muted } from "../../components/ui";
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
  const session = q.data;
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
      {q.isPending ? (
        <LoadingState />
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Roster could not be loaded"))}
          onRetry={() => void q.refetch()}
        />
      ) : session ? (
        <>
          <Card style={{ gap: 4, padding: 16 }}>
            <Label style={{ fontWeight: "700" }}>
              {session.booked_spots}/{session.capacity} {t("reserved")}
            </Label>
            <Muted style={{ fontSize: 12 }}>
              {session.workers
                .map((w) =>
                  `${w.worker.user.first_name} ${w.worker.user.last_name}`.trim(),
                )
                .join(", ") || session.worker_name_snapshot}
            </Muted>
            {session.status !== "SCHEDULED" ? (
              <StatusBadge status={session.status} />
            ) : null}
          </Card>
          <ClassActions session={session} inlineSettings />
          <View style={{ gap: 12 }}>
            <Label
              accessibilityRole="header"
              style={{ fontSize: 16, fontWeight: "700" }}
            >
              {t("Attendees")}
            </Label>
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
                          {billing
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
                                  : "Paid",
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
