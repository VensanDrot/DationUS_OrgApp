import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";
import { Label } from "./ui";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { useTheme } from "../design/theme";
export function DateField({
  label,
  value,
  onChange,
  disabled = false,
  placeholder,
}: {
  disabled?: boolean;
  placeholder?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const locale = usePreferences((s) => s.locale);
  const t = useT();
  const { dark, colors } = useTheme();
  const parsed = parseISO(value);
  const date = Number.isFinite(parsed.getTime()) ? parsed : new Date();
  return (
    <View style={{ gap: 8 }}>
      <Label style={{ color: colors["text-muted"] }}>{label}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => setOpen(!open)}
        style={{
          minHeight: 44,
          borderWidth: 1,
          borderColor: open ? colors.brand : colors.border,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: colors.surface,
        }}
      >
        <CalendarDays size={18} color={colors["text-subtle"]} />
        <Label>
          {value
            ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                date,
              )
            : placeholder ?? t("All dates")}
        </Label>
      </Pressable>
      {open && !disabled ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          themeVariant={dark ? "dark" : "light"}
          onChange={(event, next) => {
            if (Platform.OS !== "ios") setOpen(false);
            if (event.type === "set" && next)
              onChange(format(next, "yyyy-MM-dd"));
          }}
        />
      ) : null}
    </View>
  );
}
