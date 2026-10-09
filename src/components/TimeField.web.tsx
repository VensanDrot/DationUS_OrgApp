import { View } from "react-native";
import { Label } from "./ui";
import { fonts, useTheme } from "../design/theme";
import type { TimeFieldProps } from "./TimeField";
export function TimeField({
  label,
  value,
  onChange,
  disabled,
}: TimeFieldProps) {
  const { colors, dark } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Label style={{ color: colors["text-muted"] }}>{label}</Label>
      <input
        type="time"
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{
          minHeight: 44,
          minWidth: 0,
          width: "100%",
          boxSizing: "border-box",
          borderRadius: 12,
          padding: 12,
          border: `1px solid ${colors.border}`,
          background: colors.surface,
          color: colors.text,
          fontFamily: fonts.regular,
          fontSize: 14,
          colorScheme: dark ? "dark" : "light",
        }}
      />
    </View>
  );
}
