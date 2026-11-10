import { View, Pressable, useWindowDimensions } from "react-native";
import { Star, Trash2, Plus } from "lucide-react-native";
import { Field } from "./Field";
import { Label, Muted } from "./ui";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import type { ContactDraft } from "../lib/customerForm";
export function CustomerContactRows({
  kind,
  rows,
  onChange,
  disabled = false,
}: {
  kind: "emails" | "phones";
  rows: ContactDraft[];
  onChange: (rows: ContactDraft[]) => void;
  disabled?: boolean;
}) {
  const t = useT(),
    { colors } = useTheme(),
    { width, fontScale } = useWindowDimensions();
  const stacked = width < 640 || fontScale > 1.4;
  const update = (index: number, patch: Partial<ContactDraft>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Label
          style={{
            flex: 1,
            fontSize: 10,
            letterSpacing: 0.5,
            fontFamily: fonts.semibold,
            color: colors["text-subtle"],
            textTransform: "uppercase",
          }}
        >
          {t(kind === "emails" ? "Email addresses" : "Phone numbers")}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(kind === "emails" ? "Add email" : "Add phone")}
          accessibilityState={{ disabled: disabled || rows.length >= 10 }}
          disabled={disabled || rows.length >= 10}
          hitSlop={6}
          style={{ minHeight: 32, flexDirection: "row", alignItems: "center", gap: 4, opacity: disabled || rows.length >= 10 ? 0.5 : 1 }}
          onPress={() => onChange([...rows, { value: "", label: "", primary: !rows.length }])}
        >
          <Plus size={12} color={colors.brand} />
          <Label style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.brand }}>{t(kind === "emails" ? "Add email" : "Add phone")}</Label>
        </Pressable>
      </View>
      {!rows.length ? (
        <View style={{ borderWidth: 1, borderStyle: "dashed", borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 }}><Muted style={{ fontSize: 12, color: colors["text-subtle"] }}>{t("None added.")}</Muted></View>
      ) : (
        rows.map((row, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              flexWrap: stacked ? "wrap" : "nowrap",
              alignItems: "center",
              gap: 8,
            }}
          >
            <View style={{ flex: stacked ? undefined : 1, width: stacked ? "100%" : undefined, minWidth: 0, alignSelf: "stretch" }}>
              <Field
                hideLabel
                label={`${t(kind === "emails" ? "Email" : "Phone")} ${index + 1}`}
                value={row.value}
                placeholder={
                  kind === "emails" ? "maria@example.com" : "(555) 013-4000"
                }
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                keyboardType={kind === "emails" ? "email-address" : "phone-pad"}
                maxLength={kind === "emails" ? 255 : 20}
                editable={!disabled}
                onChangeText={(value) => update(index, { value })}
              />
            </View>
            <View
              style={{
                width: stacked ? undefined : 112,
                flex: stacked ? 1 : undefined,
                minWidth: 0,
              }}
            >
              <Field
                hideLabel
                label={t("Label (optional)")}
                placeholder={t("Label")}
                value={row.label}
                maxLength={50}
                editable={!disabled}
                onChangeText={(label) => update(index, { label })}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(row.primary ? "Primary" : "Make primary")}
                accessibilityState={{ selected: row.primary, disabled }}
                disabled={disabled}
                onPress={() =>
                  onChange(
                    rows.map((item, i) => ({ ...item, primary: i === index })),
                  )
                }
                style={{
                  width: 44,
                  minHeight: 44,
                  borderRadius: 12,
                  backgroundColor: row.primary ? colors["warning-subtle"] : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Star
                  size={16}
                  color={row.primary ? colors.warning : colors["text-subtle"]}
                  fill={row.primary ? colors.warning : "transparent"}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t("Remove")} ${t(kind === "emails" ? "Email" : "Phone")} ${index + 1}`}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => {
                  const next = rows.filter((_, i) => i !== index);
                  if (next.length && !next.some((item) => item.primary))
                    next[0] = { ...next[0], primary: true };
                  onChange(next);
                }}
                style={{
                  width: 44,
                  minHeight: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Trash2 size={18} color={colors["text-muted"]} />
              </Pressable>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
