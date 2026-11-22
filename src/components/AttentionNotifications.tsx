import { View, Pressable } from "react-native";
import { router, type Href } from "expo-router";
import { useAttentionItems } from "../hooks/useAttentionItems";
import {
  ArrowRight,
  CalendarClock,
  CreditCard,
  Clock3,
  CalendarX2,
  MailWarning,
  Users,
} from "lucide-react-native";
import { Label, Muted, Button } from "./ui";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { actionDestination } from "../lib/actionDestination";
const labels: Record<string, string> = {
  REFUND: "Refund review",
  ENROLLMENT: "Payment deadlines",
  RECOVERY: "Unresolved closures",
  MESSAGE: "Failed messages",
  FOLLOW_UP: "Customer follow-up",
  ACCOUNT_LINK: "Account connections",
  WAITLIST: "Live waitlist offers",
};
const icons = {
  REFUND: CreditCard,
  ENROLLMENT: Clock3,
  RECOVERY: CalendarX2,
  MESSAGE: MailWarning,
  FOLLOW_UP: Users,
  ACCOUNT_LINK: Users,
  WAITLIST: CalendarClock,
};
export function AttentionNotifications({
  onNavigate = (href) => router.push(href),
  compact = false,
}: {
  onNavigate?: (href: Href) => void;
  compact?: boolean;
}) {
  const t = useT(),
    { colors } = useTheme();
  const q = useAttentionItems(),
    enabled = q.enabled;
  if (!enabled) return null;
  if (q.isPending) return <Muted>{t("Checking attention items…")}</Muted>;
  if (q.error)
    return (
      <View style={{ padding: compact ? 16 : 0, gap: 8 }}>
        <Muted accessibilityRole="alert">{t("Attention items could not be loaded.")}</Muted>
        <Button
          variant="ghost"
          label={t("Try again")}
          onPress={() => {
            void q.refetch();
          }}
        />
      </View>
    );
  if (!q.data.total) return null;
  return (
    <View
      style={{
        borderWidth: compact ? 0 : 1,
        borderColor: colors.border,
        borderRadius: 12,
        backgroundColor: colors.surface,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          padding: 16,
          paddingBottom: 8,
        }}
      >
        <Label
          style={{
            fontSize: 12,
            fontFamily: fonts.semibold,
            color: colors["text-muted"],
          }}
        >
          {t("Needs attention")}
        </Label>
        <Label
          style={{
            fontSize: 12,
            color: colors.warning,
            backgroundColor: colors["warning-subtle"],
            paddingHorizontal: 8,
            borderRadius: 20,
          }}
        >
          {q.data.total}
        </Label>
        <Pressable
          accessibilityRole="link"
          onPress={() => onNavigate("/action-inbox")}
          style={{ marginLeft: "auto", padding: 4 }}
        >
          <Label
            style={{
              fontSize: 12,
              color: colors.brand,
              fontFamily: fonts.semibold,
            }}
          >
            {t("View all")}
          </Label>
        </Pressable>
      </View>
      <Label
        style={{
          fontSize: 12,
          color: colors["text-muted"],
          paddingHorizontal: 16,
          paddingBottom: 8,
        }}
      >
        {t(
          "Stays here until resolved. Marking notifications read does not clear these items.",
        )}
      </Label>
      <View style={{ padding: 8, paddingTop: 0 }}>
        {q.data.items.slice(0, 5).map((item) => {
          const Icon = icons[item.kind as keyof typeof icons] ?? CalendarClock,
            destination = actionDestination(item.href);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="link"
              onPress={() => onNavigate(destination ?? "/action-inbox")}
              style={({ pressed }) => ({
                padding: 8,
                paddingVertical: 10,
                borderRadius: 8,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: pressed
                  ? colors["surface-muted"]
                  : "transparent",
              })}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  backgroundColor: colors["surface-muted"],
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={17} color={colors["text-muted"]} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Label style={{ fontSize: 12, color: colors["text-muted"] }}>
                  {t(labels[item.kind] ?? "Needs attention")}
                </Label>
                <Label numberOfLines={2} style={{ fontFamily: fonts.medium }}>
                  {item.label}
                </Label>
              </View>
              <ArrowRight size={14} color={colors["text-muted"]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
