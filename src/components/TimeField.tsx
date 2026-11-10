import { SheetPresence } from "./SheetPresence";
import { Sheet } from "./Sheet";
import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { Clock3 } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Label, Button } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
export type TimeFieldProps = {
  label: string;
  value: string;
  disabled?: boolean;
  hideLabel?: boolean;
  onChange: (value: string) => void;
};
export function TimeField({
  label,
  value,
  onChange,
  disabled = false,
  hideLabel = false,
}: TimeFieldProps) {
  const [open, setOpen] = useState(false),
    { colors, dark } = useTheme(),
    t = useT(),
    locale = usePreferences((s) => s.locale);
  if (disabled && open) setOpen(false);
  // Wall-clock input: never convert branch hours through a device/UTC offset.
  const parts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  const date = new Date(
    2000,
    0,
    15,
    parts ? Number(parts[1]) : 9,
    parts ? Number(parts[2]) : 0,
  );
  const displayTime = parts
    ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date)
    : value;
  return (
    <View style={{ gap: 8, minWidth: 0 }}>
      {!hideLabel ? (
        <Label style={{ color: colors["text-muted"] }}>{label}</Label>
      ) : null}
      <Pressable
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${displayTime}`}
        accessibilityState={{ disabled, expanded: open }}
        onPress={() => setOpen(!open)}
        style={{
          minHeight: 44,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 12,
          gap: 8,
          flexDirection: "row",
          alignItems: "center",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Clock3 size={18} color={colors["text-subtle"]} />
        <Label>{displayTime}</Label>
      </Pressable>
      <SheetPresence disabled={Platform.OS !== "ios"}>{open && !disabled ? (
        Platform.OS === "ios" ? (
          <Sheet title={label} onClose={() => setOpen(false)}>
            <DateTimePicker
              value={date}
              mode="time"
              display="spinner"
              locale={locale}
              themeVariant={dark ? "dark" : "light"}
              style={{ alignSelf: "center", maxWidth: "100%" }}
              onChange={(event, next) => {
                if (event.type === "set" && next)
                  onChange(
                    `${String(next.getHours()).padStart(2, "0")}:${String(next.getMinutes()).padStart(2, "0")}`,
                  );
              }}
            />
            <Button label={t("Done")} onPress={() => setOpen(false)} />
          </Sheet>
        ) : (
          <DateTimePicker
            value={date}
            mode="time"
            display="default"
            onChange={(event, next) => {
              setOpen(false);
              if (event.type === "set" && next)
                onChange(
                  `${String(next.getHours()).padStart(2, "0")}:${String(next.getMinutes()).padStart(2, "0")}`,
                );
            }}
          />
        )
      ) : null}</SheetPresence>
    </View>
  );
}
