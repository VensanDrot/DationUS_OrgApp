import { StatusBadge } from "../StatusBadge";
import type { ReactNode } from "react";
import { View } from "react-native";
import {
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  ChevronRight,
} from "lucide-react-native";
import { Button, Card, Label, Muted } from "../ui";
import { fonts, useTheme } from "../../design/theme";
import { useT } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import type { BookingDetail } from "../../types/booking.types";

export function BookingSummary({
  booking: b,
  actions,
}: {
  booking: BookingDetail;
  actions: ReactNode;
}) {
  const t = useT(),
    locale = usePreferences((s) => s.locale);
  const { colors } = useTheme();
  const date = new Date(b.starts_at);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: b.branch_timezone_snapshot,
    }).format(date);
  const initials = b.customer_name_snapshot
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <Card style={{ gap: 20 }}>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors["brand-subtle"],
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Label
            style={{
              color: colors.brand,
              fontFamily: fonts.semibold,
              fontSize: 16,
            }}
          >
            {initials}
          </Label>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Label
            accessibilityRole="header"
            style={{ fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26 }}
          >
            {b.customer_name_snapshot}
          </Label>
          <Muted>{b.service_name_snapshot}</Muted>
        </View>
      </View>
      <StatusBadge status={b.status} />
      <View
        style={{
          gap: 15,
          paddingVertical: 18,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: colors.border,
        }}
      >
        <DetailRow
          icon={<CalendarDays size={18} color={colors["text-subtle"]} />}
        >
          <Label style={{ fontFamily: fonts.medium }}>
            {format({
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </Label>
        </DetailRow>
        <DetailRow icon={<Clock3 size={18} color={colors["text-subtle"]} />}>
          <Label>
            {format({ timeStyle: "short" })}
            {b.duration_minutes
              ? ` · ${t("{{minutes}} min", { minutes: b.duration_minutes })}`
              : ""}
          </Label>
          <Label
            style={{
              color: colors["text-subtle"],
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            {b.branch_timezone_snapshot}
          </Label>
        </DetailRow>
        <DetailRow icon={<MapPin size={18} color={colors["text-subtle"]} />}>
          <Label>{b.branch_name_snapshot}</Label>
        </DetailRow>
        <DetailRow icon={<UserRound size={18} color={colors["text-subtle"]} />}>
          <Label>{b.worker_name_snapshot}</Label>
        </DetailRow>
      </View>
      {actions}
    </Card>
  );
}
function DetailRow({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
      <View style={{ paddingTop: 1 }}>{icon}</View>
      <View style={{ flex: 1, gap: 3 }}>{children}</View>
    </View>
  );
}
export function BookingPaymentSummary({
  booking: b,
  onOpen,
  canRecord = false,
}: {
  booking: BookingDetail;
  canRecord?: boolean;
  onOpen: (action?: "record" | "request") => void;
}) {
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme();
  const money = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: b.currency,
    }).format(amount / 100);
  return (
    <Card style={{ gap: 16 }}>
      <Label
        accessibilityRole="header"
        style={{ fontFamily: fonts.semibold, fontSize: 16 }}
      >
        {t("Payment summary")}
      </Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 20 }}>
        <View style={{ flexGrow: 1, gap: 5 }}>
          <Muted>{t("Total")}</Muted>
          <Label
            style={{ fontSize: 22, lineHeight: 28, fontFamily: fonts.semibold }}
          >
            {money(b.total_cents)}
          </Label>
        </View>
        <View style={{ flexGrow: 1, gap: 5 }}>
          <Muted>{t("Paid")}</Muted>
          <Label
            style={{ fontSize: 22, lineHeight: 28, fontFamily: fonts.semibold }}
          >
            {money(b.paid_cents)}
          </Label>
        </View>
      </View>
      <StatusBadge status={b.payment_status} />
      {canRecord ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button
            size="sm"
            label={t("Record payment")}
            onPress={() => onOpen("record")}
          />
          <Button
            size="sm"
            variant="outline"
            label={t("Request payment")}
            onPress={() => onOpen("request")}
          />
        </View>
      ) : null}
      <Button
        label={t("View payments")}
        variant="outline"
        trailing={<ChevronRight size={16} color={colors["text-muted"]} />}
        onPress={() => onOpen()}
      />
    </Card>
  );
}
