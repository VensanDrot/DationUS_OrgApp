import { SheetPresence } from "./SheetPresence";
import { useState } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import {
  Copy,
  List,
  CalendarDays,
  Plus,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { api, errorText } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { localDate } from "../lib/bookingCalendar";
import {
  copyOpeningDay,
  openingForDate,
  monthDates,
  weekDays,
  dayNames,
  type WeekHours,
  type OpeningException,
} from "../lib/openingHours";
import { fonts, useTheme } from "../design/theme";
import { Label, Muted, Button } from "./ui";
import { TimeField } from "./TimeField";
import { SegmentedControl } from "./SegmentedControl";
import { Sheet } from "./Sheet";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./PageElements";

export function OpeningHoursEditor({
  value,
  initial,
  timezone,
  branchId,
  calendarExceptions,
  disabled,
  onChange,
  onDatePress,
}: {
  value: WeekHours;
  initial: WeekHours;
  timezone: string;
  branchId?: string;
  calendarExceptions?: OpeningException[];
  disabled: boolean;
  onChange: (week: WeekHours) => void;
  onDatePress?: (date: string) => void;
}) {
  const t = useT(),
    { colors } = useTheme(),
    locale = usePreferences((s) => s.locale),
    org = useOrganization((s) => s.organization)!,
    { width } = useWindowDimensions();
  const today = localDate(new Date(), timezone);
  const [mode, setMode] = useState<"list" | "calendar">("list"),
    [copy, setCopy] = useState<number | null>(null),
    [month, setMonth] = useState(today.slice(0, 7)),
    [selected, setSelected] = useState(today);
  if (disabled && copy !== null) setCopy(null);
  const exceptions = useQuery({
    queryKey: ["org", org.id, "branch-exceptions", branchId],
    enabled: calendarExceptions === undefined && !!branchId && mode === "calendar",
    queryFn: async ({ signal }) =>
      (
        await api.get<OpeningException[]>(
          `/orgs/${org.id}/branches/${branchId}/exceptions`,
          { signal },
        )
      ).data,
  });
  const iconButton = (
    label: string,
    Icon: typeof Plus,
    onPress: () => void,
    inactive = disabled,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        opacity: inactive ? 0.4 : 1,
      }}
    >
      <Icon size={16} color={colors["text-muted"]} />
    </Pressable>
  );
  const visibleExceptions = calendarExceptions ?? exceptions.data ?? [];
  const selectedHours = openingForDate(value, visibleExceptions, selected);
  const shiftMonth = (delta: number) => {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + delta);
    setMonth(date.toISOString().slice(0, 7));
  };
  return (
    <View style={{ gap: 16 }}>
      <View style={{ width: "100%", maxWidth: 360 }}>
        <SegmentedControl
          label={t("Schedule view")}
          value={mode}
          onChange={setMode}
          options={[
            {
              value: "list",
              label: t("List"),
              icon: <List size={14} color={colors["text-muted"]} />,
            },
            {
              value: "calendar",
              label: t("Calendar"),
              icon: <CalendarDays size={14} color={colors["text-muted"]} />,
            },
          ]}
        />
      </View>
      {mode === "list" ? (
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          {weekDays.map((day, dayIndex) => {
            const ranges = value[String(day)] ?? [],
              update = (next: typeof ranges) =>
                onChange({ ...value, [String(day)]: next });
            const dirty =
              JSON.stringify(ranges) !==
              JSON.stringify(initial[String(day)] ?? []);
            return (
              <View
                key={day}
                style={{
                  padding: 12,
                  gap: 8,
                  borderTopWidth: dayIndex ? 1 : 0,
                  borderColor: colors.border,
                  backgroundColor:
                    dayIndex % 2 ? colors["surface-soft"] : colors.surface,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View>
                    <Label style={{ fontFamily: fonts.medium }}>
                      {t(dayNames[day].slice(0, 3))}
                    </Label>
                    <Muted style={{ fontSize: 10, textTransform: "uppercase" }}>
                      {ranges.length
                        ? `${ranges.length} ${t(ranges.length === 1 ? "range" : "ranges")}`
                        : t("Off")}
                    </Muted>
                  </View>
                  <View style={{ flexDirection: "row" }}>
                    {iconButton(t("Add hours"), Plus, () =>
                      update([...ranges, { start: "09:00", end: "17:00" }]),
                    )}
                    {iconButton(
                      t("Copy this day to…"),
                      Copy,
                      () => setCopy(day),
                      disabled || !ranges.length,
                    )}
                    {ranges.length > 0 &&
                      iconButton(t("Mark as day off"), X, () => update([]))}
                    {dirty &&
                      iconButton(
                        t("Reset day"),
                        RotateCcw,
                        () =>
                          update(
                            (initial[String(day)] ?? []).map((r) => ({ ...r })),
                          ),
                        disabled,
                      )}
                  </View>
                </View>
                {ranges.map((range, index) => (
                  <View
                    key={index}
                    style={{
                      flexDirection: "row",
                      gap: 4,
                      alignItems: "center",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <TimeField
                        hideLabel
                        label={`${t(dayNames[day])} — ${t("Start time")}`}
                        value={range.start}
                        disabled={disabled}
                        onChange={(start) =>
                          update(
                            ranges.map((r, i) =>
                              i === index ? { ...r, start } : r,
                            ),
                          )
                        }
                      />
                    </View>
                    <Muted>–</Muted>
                    <View style={{ flex: 1 }}>
                      <TimeField
                        hideLabel
                        label={`${t(dayNames[day])} — ${t("End time")}`}
                        value={range.end}
                        disabled={disabled}
                        onChange={(end) =>
                          update(
                            ranges.map((r, i) =>
                              i === index ? { ...r, end } : r,
                            ),
                          )
                        }
                      />
                    </View>
                    {iconButton(t("Remove"), X, () =>
                      update(ranges.filter((_, i) => i !== index)),
                    )}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {iconButton(
              t("Previous month"),
              ChevronLeft,
              () => shiftMonth(-1),
              false,
            )}
            <Label style={{ fontFamily: fonts.semibold }}>
              {new Intl.DateTimeFormat(locale, {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(`${month}-01T12:00:00Z`))}
            </Label>
            {iconButton(
              t("Next month"),
              ChevronRight,
              () => shiftMonth(1),
              false,
            )}
          </View>
          {calendarExceptions === undefined && branchId && exceptions.isPending ? (
            <LoadingState />
          ) : calendarExceptions === undefined && exceptions.error ? (
            <ErrorState
              message={errorText(
                exceptions.error,
                t("Unable to load. Try again."),
              )}
              onRetry={() => void exceptions.refetch()}
            />
          ) : (
            <>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {weekDays.map((day) => (
                  <View
                    key={day}
                    style={{
                      width: "14.2857%",
                      alignItems: "center",
                      paddingVertical: 8,
                    }}
                  >
                    <Muted style={{ fontSize: 11 }}>
                      {t(dayNames[day].slice(0, 3))}
                    </Muted>
                  </View>
                ))}
                {monthDates(month).map((date) => {
                  const hours = openingForDate(
                      value,
                      visibleExceptions,
                      date,
                    ),
                    active = date === selected;
                  return (
                    <Pressable
                      key={date}
                      accessibilityRole="button"
                      accessibilityLabel={`${date}: ${hours.ranges.map((r) => `${r.start}–${r.end}`).join(", ") || t("Closed")}`}
                      accessibilityState={{ selected: active }}
                      onPress={() => {
                        setSelected(date);
                        if (!disabled) onDatePress?.(date);
                      }}
                      style={{
                        width: "14.2857%",
                        minHeight: width >= 640 ? 72 : 54,
                        borderWidth: 0.5,
                        borderColor: active ? colors.brand : colors.border,
                        backgroundColor: active
                          ? colors["surface-soft"]
                          : colors.surface,
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                        opacity: date.startsWith(month) ? 1 : 0.4,
                      }}
                    >
                      <Label
                        style={{
                          fontFamily:
                            date === today ? fonts.bold : fonts.regular,
                        }}
                      >
                        {Number(date.slice(8))}
                      </Label>
                      <View
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: 3,
                          backgroundColor: hours.ranges.length
                            ? colors.success
                            : colors["text-subtle"],
                        }}
                      />
                    </Pressable>
                  );
                })}
              </View>
              <View style={{ gap: 6 }}>
                <Label style={{ fontFamily: fonts.semibold }}>
                  {new Intl.DateTimeFormat(locale, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${selected}T12:00:00Z`))}
                </Label>
                <Muted>
                  {selectedHours.ranges
                    .map((r) => `${r.start}–${r.end}`)
                    .join(", ") || t("Closed")}
                </Muted>
                {selectedHours.exceptions.map((e) => (
                  <Muted key={e.id}>
                    {e.reason ||
                      t(e.type === "CUSTOM_HOURS" ? "Custom hours" : "Closed")}
                  </Muted>
                ))}
                <Muted>
                  {t("Select a date to add closed days or special hours.")}
                </Muted>
              </View>
            </>
          )}
        </View>
      )}
      <SheetPresence>
        {copy !== null && !disabled ? (
          <Sheet title={t("Copy this day to…")} onClose={() => setCopy(null)}>
            {[
              { label: "Weekdays", days: [1, 2, 3, 4, 5] },
              { label: "Weekend", days: [6, 0] },
              { label: "Every day", days: weekDays },
              ...weekDays
                .filter((d) => d !== copy)
                .map((d) => ({ label: dayNames[d], days: [d] })),
            ].map((option) => (
              <Button
                key={option.label}
                variant="ghost"
                disabled={disabled}
                label={t(option.label)}
                onPress={() => {
                  if (!disabled)
                    onChange(copyOpeningDay(value, copy, option.days));
                  setCopy(null);
                }}
              />
            ))}
          </Sheet>
        ) : null}
      </SheetPresence>
    </View>
  );
}
