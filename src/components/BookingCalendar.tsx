import { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Pressable,
  Image,
  useWindowDimensions,
} from "react-native";
import { CalendarClock } from "lucide-react-native";
import { Label } from "./ui";
import { EmptyState } from "./PageElements";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import {
  calendarEvents,
  calendarRows,
  localDate,
  localMinutes,
  type CalendarWorker,
} from "../lib/bookingCalendar";
import type { Booking } from "../types/booking.types";
const HOUR = 132,
  MINUTE = HOUR / 60,
  WIDTH = HOUR * 24,
  LABEL = 148;
const tones = ["#8b5cf6", "#10b981", "#0ea5e9", "#f59e0b", "#f43f5e"];
function tone(b: Booking) {
  if (["CANCELLED", "NO_SHOW"].includes(b.status)) return "#ef4444";
  let hash = 0;
  for (const char of b.service_id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return tones[Math.abs(hash) % tones.length];
}
export function BookingCalendar({
  bookings,
  workers,
  date,
  groupByBranch,
  onSelect,
  openingStart,
}: {
  bookings: Booking[];
  workers: CalendarWorker[];
  date: string;
  groupByBranch: boolean;
  onSelect: (b: Booking) => void;
  openingStart?: number;
}) {
  const t = useT(),
    { colors, dark } = useTheme(),
    locale = usePreferences((s) => s.locale);
  const { height: windowHeight } = useWindowDimensions();
  const timeline = useRef<ScrollView>(null),
    focused = useRef(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const rows = useMemo(
    () =>
      calendarRows(bookings, workers).map((worker) => {
        const events = calendarEvents(
          bookings.filter(
            (b) =>
              b.worker_id === worker.id && b.branch_id === worker.branch_id,
          ),
          date,
          worker.timezone,
        );
        return {
          worker,
          events,
          height: Math.max(
            116,
            116 + Math.max(0, ...events.map((e) => e.lane)) * 66,
          ),
        };
      }),
    [bookings, workers, date],
  );
  const focus = () => {
    if (focused.current) return;
    focused.current = true;
    const weekday = new Date(date + "T12:00:00Z").getUTCDay();
    const starts = workers.flatMap((w) =>
      w.schedule_blocks
        .filter((b) => b.day_of_week === weekday)
        .map(
          (b) => Number(b.start.slice(0, 2)) * 60 + Number(b.start.slice(3, 5)),
        ),
    );
    const earliest =
      openingStart ??
      (starts.length
        ? Math.min(...starts)
        : bookings.length
          ? Math.min(
              ...bookings.map((b) =>
                localMinutes(b.starts_at, b.branch_timezone_snapshot),
              ),
            )
          : 540);
    timeline.current?.scrollTo({
      x: Math.max(0, earliest - 60) * MINUTE,
      animated: false,
    });
  };
  if (!rows.length)
    return (
      <EmptyState
        icon={<CalendarClock size={24} color={colors["text-subtle"]} />}
        title={t(
          groupByBranch
            ? "No workers across these branches"
            : "No workers at this branch",
        )}
        description={t(
          "Assign a worker and set their schedule before creating bookings.",
        )}
      />
    );
  return (
    <View
      style={{
        height: Math.max(240, Math.min(640, windowHeight * 0.65)),
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        overflow: "hidden",
        backgroundColor: colors.surface,
      }}
    >
      <ScrollView nestedScrollEnabled showsVerticalScrollIndicator>
        <View style={{ flexDirection: "row" }}>
          <View
            style={{
              width: LABEL,
              backgroundColor: colors.surface,
              borderRightWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View
              style={{
                height: 48,
                justifyContent: "center",
                paddingHorizontal: 16,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Label
                style={{
                  fontSize: 10,
                  color: colors["text-muted"],
                  textTransform: "uppercase",
                }}
              >
                {groupByBranch ? t("Branch local time") : ""}
              </Label>
            </View>
            {rows.map(({ worker: w, height }) => (
              <View
                key={w.branch_id + w.id}
                style={{
                  height,
                  paddingHorizontal: 12,
                  flexDirection: "row",
                  gap: 8,
                  alignItems: "center",
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {w.avatar_url ? (
                  <Image
                    source={{ uri: w.avatar_url }}
                    style={{ width: 36, height: 36, borderRadius: 6 }}
                  />
                ) : (
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 6,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors["brand-subtle"],
                    }}
                  >
                    <Label
                      style={{
                        fontSize: 10,
                        color: colors.brand,
                        fontFamily: fonts.semibold,
                      }}
                    >
                      {(w.user.first_name + " " + w.user.last_name)
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join("")
                        .toUpperCase()}
                    </Label>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Label
                    numberOfLines={2}
                    style={{
                      fontSize: 12,
                      lineHeight: 16,
                      fontFamily: fonts.semibold,
                    }}
                  >
                    {w.user.first_name} {w.user.last_name}
                  </Label>
                  <Label
                    numberOfLines={1}
                    style={{
                      fontSize: 10,
                      lineHeight: 16,
                      color: colors["text-muted"],
                    }}
                  >
                    {w.profession || t("Team member")}
                  </Label>
                  {groupByBranch && (
                    <Label
                      numberOfLines={2}
                      style={{
                        fontSize: 9,
                        lineHeight: 13,
                        color: colors.brand,
                      }}
                    >
                      {w.branch_name}
                    </Label>
                  )}
                </View>
              </View>
            ))}
          </View>
          <ScrollView
            horizontal
            ref={timeline}
            nestedScrollEnabled
            onContentSizeChange={focus}
            style={{ flex: 1 }}
            showsHorizontalScrollIndicator
          >
            <View style={{ width: WIDTH }}>
              <View
                style={{
                  height: 48,
                  flexDirection: "row",
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <View
                    key={h}
                    style={{
                      width: HOUR,
                      borderLeftWidth: 1,
                      borderColor: colors.border,
                      justifyContent: "center",
                      paddingLeft: 12,
                    }}
                  >
                    <Label
                      style={{
                        fontSize: 10,
                        fontFamily: fonts.semibold,
                        color: colors["text-muted"],
                      }}
                    >
                      {new Intl.DateTimeFormat(locale, {
                        hour: "numeric",
                      }).format(new Date(2020, 0, 1, h))}
                    </Label>
                  </View>
                ))}
              </View>
              {rows.map(({ worker: w, events, height }) => (
                <View
                  key={w.branch_id + w.id}
                  style={{
                    height,
                    borderBottomWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <View
                      key={h}
                      pointerEvents="none"
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: h * HOUR,
                        borderLeftWidth: 1,
                        borderColor: colors.border,
                      }}
                    />
                  ))}
                  {localDate(now, w.timezone) === date && (
                    <View
                      accessibilityLabel={t("Current time")}
                      pointerEvents="none"
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left:
                          localMinutes(now.toISOString(), w.timezone) * MINUTE,
                        width: 1,
                        backgroundColor: "#ef4444",
                        zIndex: 2,
                      }}
                    />
                  )}
                  {events.map((b) => (
                    <View
                      key={b.id}
                      style={{
                        position: "absolute",
                        top: 27 + b.lane * 66,
                        height: 62,
                        left: b.blockStart * MINUTE,
                        width: (b.blockEnd - b.blockStart) * MINUTE,
                      }}
                    >
                      {(b.buffer_before_minutes > 0 ||
                        b.buffer_after_minutes > 0) &&
                        !["CANCELLED", "NO_SHOW"].includes(b.status) && (
                          <View
                            pointerEvents="none"
                            style={{
                              position: "absolute",
                              top: 0,
                              bottom: 0,
                              left: 0,
                              right: 0,
                              borderRadius: 6,
                              borderWidth: 1,
                              borderStyle: "dashed",
                              borderColor: colors["text-subtle"],
                              backgroundColor: colors["surface-soft"],
                            }}
                          />
                        )}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${b.service_name_snapshot}, ${b.class_session_id ? t("{{count}} attendees", { count: b.attendee_count ?? 0 }) : b.customer_name_snapshot}, ${new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: w.timezone }).format(new Date(b.starts_at))}, ${t(b.status)}`}
                        onPress={() => onSelect(b)}
                        style={({ pressed }) => ({
                          position: "absolute",
                          left: (b.start - b.blockStart) * MINUTE,
                          width: Math.max(1, (b.end - b.start) * MINUTE),
                          height: 62,
                          paddingHorizontal: 10,
                          justifyContent: "center",
                          borderWidth: 1,
                          borderRadius: 6,
                          overflow: "hidden",
                          borderColor: tone(b) + "99",
                          backgroundColor: tone(b) + (pressed ? "55" : "33"),
                          opacity: ["CANCELLED", "NO_SHOW"].includes(b.status)
                            ? 0.7
                            : 1,
                        })}
                      >
                        <Label
                          numberOfLines={1}
                          style={{
                            fontSize: 11,
                            lineHeight: 16,
                            fontFamily: fonts.semibold,
                            color: dark ? "#f8fafc" : colors.text,
                          }}
                        >
                          {b.service_name_snapshot}
                        </Label>
                        <Label
                          numberOfLines={1}
                          style={{
                            fontSize: 9,
                            lineHeight: 14,
                            marginTop: 4,
                            color: dark ? "#e2e8f0" : colors["text-muted"],
                          }}
                        >
                          {b.class_session_id
                            ? t("{{count}} attendees", {
                                count: b.attendee_count ?? 0,
                              })
                            : b.customer_name_snapshot}{" "}
                          · {t("{{count}} min", { count: b.duration_minutes })}
                        </Label>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}
