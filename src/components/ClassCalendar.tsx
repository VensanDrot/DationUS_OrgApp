import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { View, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
import { localDate, shiftDate } from "../lib/bookingCalendar";
import { Label, Muted, Button } from "./ui";
import { ErrorState, EmptyState } from "./PageElements";
import { LoadingState } from "./LoadingState";

import type {
  ClassSession,
  ClassSessionList,
} from "../types/class-session.types";
export function ClassCalendar({
  branchId,
  serviceId,
  status,
  onMore,
}: {
  branchId?: string;
  serviceId?: string;
  status?: string;
  onMore?: () => void;
}) {
  const { width } = useWindowDimensions();
  const actor = useSession((s) => s.user?.id);
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme();
  const [month, setMonth] = useState(() =>
    localDate(
      new Date(),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ).slice(0, 7),
  );
  const first = month + "-01",
    start = shiftDate(first, -new Date(first + "T12:00:00Z").getUTCDay()),
    days = Array.from({ length: 42 }, (_, i) => shiftDate(start, i));
  const q = useQuery({
    queryKey: [
      "org",
      org.id,
      actor,
      "class-calendar",
      branchId,
      serviceId,
      status,
    ],
    queryFn: async ({ signal }) => {
      const rows = new Map<string, ClassSession>();
      for (let page = 1; ; page++) {
        const { data } = await api.get<ClassSessionList>(
          `/orgs/${org.id}/class-sessions`,
          {
            signal,
            params: {
              page,
              page_size: 100,
              branch_id: branchId,
              service_id: serviceId,
              status,
            },
          },
        );
        data.items.forEach((s) => rows.set(s.id, s));
        if (page * data.page_size >= data.total) return [...rows.values()];
        if (!data.items.length || page >= 1000)
          throw Error("Incomplete calendar response");
      }
    },
  });
  const grouped = new Map<string, ClassSession[]>();
  for (const s of q.data ?? []) {
    const day = localDate(new Date(s.starts_at), s.branch.timezone);
    grouped.set(day, [...(grouped.get(day) ?? []), s]);
  }
  const move = (n: number) => {
    const d = new Date(first + "T12:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + n);
    setMonth(d.toISOString().slice(0, 7));
  };
  const agenda = [...grouped.entries()]
    .filter(([day]) => day.startsWith(month))
    .sort(([a], [b]) => a.localeCompare(b));
  const open = (session: ClassSession) =>
    router.push({ pathname: "/class/[id]", params: { id: session.id } });
  const sessionRow = (session: ClassSession, compact = false) => (
    <Pressable
      key={session.id}
      accessibilityRole="button"
      onPress={() => open(session)}
      style={{
        padding: compact ? 8 : 12,
        borderWidth: 1,
        borderColor: session.minimum_met ? colors.brand : colors.warning,
        borderRadius: 12,
        backgroundColor:
          session.minimum_met
            ? colors["brand-subtle"]
            : colors["warning-subtle"],
        flexDirection: compact ? "column" : "row",
        alignItems: compact ? "stretch" : "center",
        gap: 8,
      }}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Label
          numberOfLines={compact ? 2 : undefined}
          style={{ fontSize: compact ? 11 : 14, fontWeight: "600" }}
        >
          {session.service_name_snapshot}
        </Label>
        <Muted style={{ fontSize: compact ? 10 : 12 }}>
          {new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            minute: "2-digit",
            timeZone: session.branch.timezone,
          }).format(new Date(session.starts_at))}{" "}
          –{" "}
          {new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            minute: "2-digit",
            timeZone: session.branch.timezone,
          }).format(new Date(session.ends_at))}{" "}
          · {session.branch.name}
        </Muted>
      </View>
      <Muted style={{ fontSize: 12, fontWeight: "600" }}>
        {session.booked_spots}/{session.capacity}
        {compact ? ` ${t("reserved")}` : ""}
      </Muted>
    </Pressable>
  );
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surface,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderColor: colors.border,
          flexDirection: "row",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Previous month")}
            onPress={() => move(-1)}
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronLeft size={16} color={colors.text} />
          </Pressable>
          <Button
            variant="ghost"
            label={t("Today")}
            onPress={() =>
              setMonth(
                localDate(
                  new Date(),
                  Intl.DateTimeFormat().resolvedOptions().timeZone,
                ).slice(0, 7),
              )
            }
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Next month")}
            onPress={() => move(1)}
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronRight size={16} color={colors.text} />
          </Pressable>
        </View>
        <Label style={{ fontSize: 16, fontWeight: "700" }}>
          {new Intl.DateTimeFormat(locale, {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(first + "T12:00:00Z"))}
        </Label>
        <Muted style={{ fontSize: 14 }}>
          {t("Classes: {{count}}", { count: agenda.reduce((total, [, sessions]) => total + sessions.length, 0) })}
        </Muted>
      </View>
      {q.isPending ? (
        <LoadingState />
      ) : q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : width < 768 ? (
        <View style={{ gap: 16, padding: 16 }}>
          {agenda.length ? (
            agenda.map(([day, sessions]) => (
              <View key={day} style={{ gap: 8 }}>
                <Label style={{ fontSize: 14, fontWeight: "700" }}>
                  {new Intl.DateTimeFormat(locale, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(day + "T12:00:00Z"))}
                </Label>
                {sessions.map((session) => sessionRow(session))}
              </View>
            ))
          ) : (
            <EmptyState title={t("No classes this month")} />
          )}
        </View>
      ) : (
        <ScrollView horizontal>
          <View
            style={{
              width: Math.max(896, width - 80),
              flexDirection: "row",
              flexWrap: "wrap",
              borderTopWidth: 1,
              borderLeftWidth: 1,
              borderColor: colors.border,
            }}
          >
            {Array.from({ length: 7 }, (_, i) => (
              <View
                key={i}
                style={{
                  width: "14.285714%",
                  paddingVertical: 8,
                  backgroundColor: colors["surface-muted"],
                }}
              >
                <Label
                  style={{
                    textAlign: "center",
                    fontSize: 11,
                    color: colors["text-muted"],
                  }}
                >
                  {new Intl.DateTimeFormat(locale, {
                    weekday: "short",
                    timeZone: "UTC",
                  }).format(
                    new Date(
                      `2026-10-${String(4 + i).padStart(2, "0")}T12:00:00Z`,
                    ),
                  )}
                </Label>
              </View>
            ))}
            {days.map((day) => (
              <View
                key={day}
                style={{
                  width: "14.285714%",
                  minHeight: 128,
                  padding: 8,
                  gap: 6,
                  borderRightWidth: 1,
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: day.startsWith(month)
                    ? colors.surface
                    : colors["surface-muted"],
                }}
              >
                <Label style={{ fontSize: 13 }}>{Number(day.slice(-2))}</Label>
                {(grouped.get(day) ?? [])
                  .slice(0, 3)
                  .map((session) => sessionRow(session, true))}
                {(grouped.get(day)?.length ?? 0) > 3 ? (
                  <Button
                    variant="ghost"
                    label={`+${(grouped.get(day)?.length ?? 0) - 3} ${t("more")}`}
                    onPress={onMore ?? (() => open(grouped.get(day)![3]))}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderTopWidth: 1,
          borderColor: colors.border,
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        {[
          { text: "Ready", color: colors.brand },
          { text: "Waiting for minimum", color: colors.warning },
        ].map((item) => (
          <View
            key={item.text}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: item.color,
              }}
            />
            <Muted style={{ fontSize: 12 }}>{t(item.text)}</Muted>
          </View>
        ))}
        <Muted style={{ fontSize: 12 }}>
          {t("Times use each branch's local timezone.")}
        </Muted>
      </View>
    </View>
  );
}
