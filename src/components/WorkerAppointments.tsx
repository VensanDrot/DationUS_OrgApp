import { ErrorState } from "./PageElements";
import { WorkerWeek } from "./WorkerWeek";
import { useTheme, fonts } from "../design/theme";
import { StatusBadge } from "./StatusBadge";
import { LoadingState } from "./LoadingState";
import { refreshTeamAccess } from "../lib/team/refreshAccess";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { parseISO } from "date-fns";
import { Screen, Title, Label, Muted, Card, Button } from "./ui";
import { SearchBar } from "./ListControls";
import { useOrganization } from "../lib/organizations";
import { useSession, errorText } from "../lib/session";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { fetchWorkerBookings, workerDate } from "../lib/workerBookings";
import { WorkerActions } from "./WorkerActions";
export function WorkerAppointments({
  calendar = false,
}: {
  calendar?: boolean;
}) {
  const org = useOrganization((s) => s.workerOrganization)!;
  const userId = useSession((s) => s.user?.id);
  const t = useT(),
    { colors } = useTheme();
  const locale = usePreferences((s) => s.locale);
  const timezone =
    org.branches.find((b) => b.is_primary)?.timezone ??
    org.branches[0]?.timezone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [today, setToday] = useState(() => workerDate(timezone));
  useEffect(() => {
    const timer = setInterval(() => setToday(workerDate(timezone)), 30000);
    return () => clearInterval(timer);
  }, [timezone]);
  const [date, setDate] = useState(today);
  const day = calendar ? date : today;
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: ["worker", org.id, org.worker_id, userId, "bookings", day],
    queryFn: ({ signal }) => fetchWorkerBookings(org.id, { date: day }, signal),
    enabled: !calendar,
    refetchInterval: 30000,
  });
  const items = query.data ?? [];
  const groups = new Map<string, typeof items>();
  for (const item of items) {
    const key = item.class_session_id ?? item.id;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const time = (value: string, zone: string) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: zone,
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  const visible = [...groups.values()]
    .filter((group) =>
      group.some((b) =>
        [
          b.customer_name_snapshot,
          b.service_name_snapshot,
          b.branch_name_snapshot,
          time(b.starts_at, b.branch_timezone_snapshot),
          time(b.ends_at, b.branch_timezone_snapshot),
          t(b.payment_status.toLowerCase().replaceAll("_", " ")),
          t(b.status.toLowerCase().replaceAll("_", " ")),
        ]
          .join(" ")
          .toLocaleLowerCase(locale)
          .includes(search.trim().toLocaleLowerCase(locale)),
      ),
    )
    .sort((a, b) => a[0].starts_at.localeCompare(b[0].starts_at));
  const money = (value: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      value / 100,
    );
  const refresh = () => {
    void query.refetch();
    void refreshTeamAccess().catch(() => {});
  };
  if (calendar)
    return (
      <Screen>
        <View style={{gap:4}}>
        <Muted
          style={{
            color: colors.brand,
            fontSize: 12,
            fontFamily: fonts.semibold,
            textTransform: "uppercase",
            letterSpacing: 1.4,
          }}
        >
          {t("My work")}
        </Muted>
        <Title>{t("Calendar")}</Title>
        <Muted>
          {t("Your assigned appointments at {{organization}}.", {
            organization: org.company_name,
          })}
        </Muted>
        </View>
        <WorkerWeek date={date} onChange={setDate} today={today} bookingAction={org.permissions.includes("CREATE_OWN_BOOKING") ? (
          <Button label={t("New booking")} onPress={() => router.push("/my-bookings/new")}/>
        ) : <Muted>{t("To add walk-ins or phone bookings, ask an organization manager to enable Create own bookings in Team → Workers → Worker access.")}</Muted>} />
      </Screen>
    );
  return (
    <Screen onRefresh={refresh} refreshing={query.isRefetching}>
      <View style={{ gap: 4 }}>
        <Muted
          style={{
            color: colors.brand,
            fontSize: 12,
            fontFamily: fonts.semibold,
            textTransform: "uppercase",
            letterSpacing: 1.4,
          }}
        >
          {t("My work")}
        </Muted>
        <Title>{t("My day")}</Title>
        <Muted>
          {new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(
            parseISO(today),
          )}{" "}
          · {org.company_name}
        </Muted>
      </View>
      {org.permissions.includes("CREATE_OWN_BOOKING") ? (
        <Button
          label={t("New booking")}
          onPress={() => router.push("/my-bookings/new")}
        />
      ) : (
        <Muted>
          {t(
            "To add walk-ins or phone bookings, ask an organization manager to enable Create own bookings in Team → Workers → Worker access.",
          )}
        </Muted>
      )}
      <View
        style={{
          flexDirection: "row",
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 16,
          backgroundColor: colors.surface,
          overflow: "hidden",
        }}
      >
        {[
          [
            "Upcoming",
            items.filter((b) => ["PENDING", "CONFIRMED"].includes(b.status))
              .length,
          ],
          [
            "In progress",
            items.filter((b) => b.status === "IN_PROGRESS").length,
          ],
          ["Completed", items.filter((b) => b.status === "COMPLETED").length],
        ].map(([label, count]) => (
          <View
            style={{
              flex: 1,
              padding: 12,
              gap: 4,
              borderRightWidth: label === "Completed" ? 0 : 1,
              borderColor: colors.border,
            }}
            key={label}
          >
            <Title>{query.isPending ? "—" : count}</Title>
            <Muted numberOfLines={1} style={{ fontSize: 11 }}>
              {t(String(label))}
            </Muted>
          </View>
        ))}
      </View>
      <SearchBar
        autoSearch
        value={search}
        onChange={setSearch}
        label={t("Search appointments by customer, service, time, or status…")}
        onSearch={() => {}}
      />
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={refresh}
        />
      ) : !visible.length ? (
        <Card
          style={{
            borderStyle: "dashed",
            alignItems: "center",
            paddingVertical: 40,
          }}
        >
          <Label>
            {t(
              items.length
                ? "No appointments match your search"
                : "No appointments today",
            )}
          </Label>
          <Muted>{t("Your assigned appointments will appear here.")}</Muted>
        </Card>
      ) : (
        visible.map((group) => {
          const first = group[0];
          return (
            <Card key={first.class_session_id ?? first.id}>
              <Label>{first.service_name_snapshot}</Label>
              {first.intake_channel ? (
                <Muted>
                  {t(
                    first.intake_channel === "WALK_IN"
                      ? "Walk-in"
                      : "Phone booking",
                  )}
                </Muted>
              ) : null}
              <Muted>
                {time(first.starts_at, first.branch_timezone_snapshot)} –{" "}
                {time(first.ends_at, first.branch_timezone_snapshot)} ·{" "}
                {first.branch_name_snapshot}
              </Muted>
              {group.map((booking) => (
                <View key={booking.id} style={{ gap: 12 }}>
                  <Label>{booking.customer_name_snapshot}</Label>
                  <StatusBadge status={booking.status} />
                  <Muted>
                    {t("Amount due")}:{" "}
                    {money(
                      Math.max(
                        0,
                        booking.total_cents -
                          booking.paid_cents -
                          (booking.class_coverage_cents ?? 0),
                      ),
                      booking.currency,
                    )}
                  </Muted>
                  {booking.customer_notes ? (
                    <Muted>{booking.customer_notes}</Muted>
                  ) : null}
                  {booking.worker_can_manage === false ? (
                    <Muted>{t("Lead master manages attendee actions")}</Muted>
                  ) : (
                    <WorkerActions booking={booking} org={org} />
                  )}
                </View>
              ))}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
