import { Image, Pressable, View, useWindowDimensions } from "react-native";
import { Mail, Phone, Trash2, UserCheck } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import type { CustomerListItem } from "../types/customer.types";
import { Label, Muted } from "./ui";

export function CustomerDirectoryRow({
  customer: c,
  onOpen,
  onRemove,
  last = false,
  alternate = false,
}: {
  customer: CustomerListItem;
  onOpen: () => void;
  onRemove?: () => void;
  last?: boolean;
  alternate?: boolean;
}) {
  const t = useT(),
    { colors } = useTheme(),
    { width, fontScale } = useWindowDimensions();
  const wide = width >= 640 * Math.max(1, fontScale);
  const businessName = [c.first_name, c.last_name].filter(Boolean).join(" ");
  const name = c.account_name || businessName;
  const badge = (text: string, shared = false) => (
    <View
      style={{
        flexDirection: "row",
        gap: 4,
        alignItems: "center",
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        backgroundColor: colors[shared ? "brand-subtle" : "success-subtle"],
      }}
    >
      {!shared && <UserCheck size={12} color={colors.success} />}
      <Label
        style={{
          fontSize: 10,
          lineHeight: 14,
          fontFamily: fonts.semibold,
          textTransform: "uppercase",
          color: shared ? colors.brand : colors.success,
        }}
      >
        {t(text)}
      </Label>
    </View>
  );
  return (
    <View style={{ position: "relative" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        onPress={onOpen}
        style={({ pressed }) => ({
          paddingHorizontal: 16,
          paddingVertical: 12,
          gap: 12,
          borderBottomWidth: last ? 0 : 1,
          borderColor: colors.border,
          backgroundColor: pressed ? colors["surface-muted"] : alternate ? colors.page : colors.surface,
          opacity: c.is_active ? 1 : 0.65,
        })}
      >
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: colors["brand-subtle"],
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {c.avatar_url ? (
              <Image
                source={{ uri: c.avatar_url }}
                style={{ width: 48, height: 48 }}
              />
            ) : (
              <Label
                style={{ fontFamily: fonts.semibold, color: colors.brand }}
              >
                {c.first_name.charAt(0).toUpperCase()}
              </Label>
            )}
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 6,
                alignItems: "center",
              }}
            >
              <Label
                numberOfLines={2}
                style={{ fontFamily: fonts.semibold, flexShrink: 1 }}
              >
                {name}
              </Label>
              {c.is_linked && badge("Account")}
              {c.shares_account_contacts && badge("Shared", true)}
              {!c.is_active && (
                <Muted
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    textTransform: "uppercase",
                  }}
                >
                  {t("Inactive")}
                </Muted>
              )}
            </View>
            {c.account_name && c.account_name !== businessName && (
              <Muted style={{ fontSize: 12, lineHeight: 16 }}>
                {t("Business record: {{name}}", { name: businessName })}
              </Muted>
            )}
            {c.notes && (
              <Muted
                numberOfLines={1}
                style={{
                  fontSize: 12,
                  lineHeight: 16,
                  fontStyle: "italic",
                  color: colors["text-subtle"],
                }}
              >
                {c.notes}
              </Muted>
            )}
          </View>
          {wide && <Contacts customer={c} />}
          {onRemove && wide && <View style={{ width: 44 }} />}
        </View>
        {!wide && (
          <View style={{ paddingRight: 56 }}>
            <Contacts customer={c} />
          </View>
        )}
      </Pressable>
      {onRemove && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("Remove customer")}: ${name}`}
          onPress={onRemove}
          style={{
            position: "absolute",
            right: 16,
            bottom: 12,
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Trash2 size={18} color={colors["text-muted"]} />
        </Pressable>
      )}
    </View>
  );
}
function Contacts({ customer: c }: { customer: CustomerListItem }) {
  const t = useT(),
    { colors } = useTheme();
  return (
    <View style={{ gap: 4, flexShrink: 1 }}>
      {[
        {
          Icon: Mail,
          value: c.primary_email ?? c.account_email,
          extra: (c.emails?.length ?? 0) - 1,
          account: !c.primary_email && !!c.account_email,
          empty: "No email",
        },
        {
          Icon: Phone,
          value: c.primary_phone ?? c.account_phone,
          extra: (c.phones?.length ?? 0) - 1,
          account: !c.primary_phone && !!c.account_phone,
          empty: "No phone",
        },
      ].map(({ Icon, value, extra, account, empty }) => (
        <View
          key={empty}
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <Icon size={14} color={colors["text-subtle"]} />
          <Muted
            numberOfLines={1}
            style={{ fontSize: 12, lineHeight: 16, flexShrink: 1 }}
          >
            {value || t(empty)}
          </Muted>
          {account && (
            <Label
              style={{
                fontSize: 9,
                lineHeight: 13,
                color: colors.brand,
                textTransform: "uppercase",
              }}
            >
              {t("Account")}
            </Label>
          )}
          {extra > 0 && <Muted style={{ fontSize: 12 }}>+{extra}</Muted>}
        </View>
      ))}
    </View>
  );
}
