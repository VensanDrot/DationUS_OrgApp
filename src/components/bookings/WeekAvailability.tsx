import { ActivityIndicator, Pressable, View } from "react-native";
import { ChevronLeft, ChevronRight, CircleAlert } from "lucide-react-native";
import { useQueries } from "@tanstack/react-query";
import { api } from "../../lib/session";
import { availabilityWeek, shiftAvailabilityDate } from "../../lib/availabilityWeek";
import { useT } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import { fonts, useTheme } from "../../design/theme";
import type { BookingAvailability } from "../../types/booking.types";
import { Button, Label } from "../ui";

export function WeekAvailability({ orgId, userId, bookingId, branchId, serviceId, workerId, date, disabled, onChange }: {
  orgId: string; userId: string; bookingId: string; branchId: string;
  serviceId: string; workerId: string; date: string; disabled: boolean;
  onChange: (date: string) => void;
}) {
  const t = useT(), { colors } = useTheme();
  const locale = usePreferences(s => s.locale);
  const days = availabilityWeek(date);
  const queries = useQueries({ queries: days.map(day => ({
    queryKey: ["org", orgId, userId, "reschedule-week", bookingId, branchId, serviceId, workerId, day],
    enabled: !disabled && !!workerId,
    queryFn: async ({ signal }: { signal: AbortSignal }) => (await api.get<BookingAvailability>(
      `/orgs/${orgId}/bookings/availability`, { signal, params: {
        branch_id: branchId, service_id: serviceId, worker_id: workerId,
        booking_id: bookingId, date: day, ignore_advance_window: true,
      } },
    )).data,
    staleTime: 15000,
    retry: false,
  })) });
  const failed = queries.some(q => q.isError);
  return <View style={{ gap: 8 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Label style={{ flex: 1, fontFamily: fonts.semibold }}>{t("Week availability")}</Label>
      {([-7, 7] as const).map(offset => {
        const Icon = offset < 0 ? ChevronLeft : ChevronRight;
        return <Pressable key={offset} accessibilityRole="button" accessibilityLabel={t(offset < 0 ? "Previous week" : "Next week")}
          accessibilityState={{ disabled }} disabled={disabled} onPress={() => onChange(shiftAvailabilityDate(date, offset))}
          style={({ pressed }) => ({ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 8, opacity: disabled ? 0.5 : 1, backgroundColor: pressed ? colors["surface-hover"] : colors.surface })}>
          <Icon size={18} color={colors.text} />
        </Pressable>;
      })}
    </View>
    <View style={{ flexDirection: "row", width: "100%" }}>
      {days.map((day, index) => {
        const q = queries[index], active = day === date;
        const available = q.data?.slots.some(s => s.worker.id === workerId) ?? false;
        const value = new Date(`${day}T12:00:00Z`);
        const status = q.isError ? t("Unable to load. Try again.") : q.isPending ? t("Loading…") : available ? t("Available") : t("No times available");
        return <Pressable key={day} accessibilityRole="button"
          accessibilityLabel={`${new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(value)}, ${status}`}
          accessibilityState={{ selected: active, disabled, busy: q.isFetching }} disabled={disabled}
          onPress={() => onChange(day)} style={({ pressed }) => ({ flex: 1, flexBasis: 0, minWidth: 0, paddingVertical: 10, paddingHorizontal: 3, alignItems: "center", gap: 4,
            borderWidth: 1, borderColor: active ? colors.brand : colors.border, borderRadius: 6,
            backgroundColor: active ? colors["brand-subtle"] : pressed ? colors["surface-hover"] : colors.surface, opacity: disabled ? 0.5 : 1 })}>
          <Label style={{ fontSize: 11, fontFamily: fonts.semibold }}>{new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(value)}</Label>
          <Label style={{ fontSize: 11, textAlign: "center", alignSelf: "stretch" }}>{new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format(value)}</Label>
          {q.isError ? <CircleAlert size={12} color={colors.text} /> : q.isPending ? <ActivityIndicator size="small" color={colors.brand} /> : <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: available ? "#10b981" : colors["text-subtle"] }} />}
        </Pressable>;
      })}
    </View>
    {failed && <View style={{ gap: 6 }}><Label accessibilityRole="alert">{t("Unable to load. Try again.")}</Label><Button secondary label={t("Retry")} disabled={disabled || queries.some(q => q.isFetching)} onPress={() => { queries.filter(q => q.isError).forEach(q => { void q.refetch(); }); }} /></View>}
  </View>;
}
