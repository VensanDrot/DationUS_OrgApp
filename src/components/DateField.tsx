import { SheetPresence } from "./SheetPresence";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, View, useWindowDimensions } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";
import { Button, Label } from "./ui";
import { Sheet } from "./Sheet";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { useTheme } from "../design/theme";
export function DateField({
  label,
  value,
  onChange,
  disabled = false,
  placeholder,
  minimumDate,
  maximumDate,
}: {
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  placeholder?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  if (disabled && open) setOpen(false);
  const { fontScale } = useWindowDimensions();
  const locale = usePreferences((s) => s.locale);
  const t = useT();
  const { dark, colors } = useTheme();
  const parsed = parseISO(value);
  const date = Number.isFinite(parsed.getTime()) ? parsed : new Date();
  const displayDate = value && Number.isFinite(parsed.getTime())
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(parsed)
    : placeholder ?? t("All dates");
  const picker = (
    <DateTimePicker
      value={new Date(Math.min(maximumDate?.getTime() ?? Infinity, Math.max(minimumDate?.getTime() ?? -Infinity, date.getTime())))}
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      mode="date"
      locale={locale}
      display={Platform.OS === "ios" ? (fontScale > 1.3 ? "spinner" : "inline") : "default"}
      style={{ alignSelf: "stretch" }}
      themeVariant={dark ? "dark" : "light"}
      onChange={(event, next) => {
        if (Platform.OS !== "ios") setOpen(false);
        if (event.type !== "set" || !next) return;
        const day = format(next, "yyyy-MM-dd");
        // Bounds represent days, even when native pickers retain a time of day.
        if ((!minimumDate || day >= format(minimumDate, "yyyy-MM-dd")) &&
            (!maximumDate || day <= format(maximumDate, "yyyy-MM-dd"))) onChange(day);
      }}
    />
  );
  return (
    <View style={{ gap: 8 }}>
      <Label style={{ color: colors["text-muted"] }}>{label}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: displayDate }}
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
        <Label style={{ flex: 1, minWidth: 0 }}>{displayDate}</Label>
      </Pressable>
      <SheetPresence disabled={Platform.OS !== "ios"}>{open && !disabled ? (
        Platform.OS === "ios" ? (
          <Sheet title={label} onClose={() => setOpen(false)}>
            {(dismiss) => <>
              {/* Clip UIKit's inline calendar to its layout bounds so its hit
                  area cannot intercept the Done button below it on iPad. */}
              <View style={{ overflow: "hidden" }}>{picker}</View>
              <Button label={t("Done")} onPress={() => dismiss()} />
            </>}
          </Sheet>
        ) : picker
      ) : null}</SheetPresence>
    </View>
  );
}
