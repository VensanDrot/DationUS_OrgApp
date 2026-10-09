import type { PropsWithChildren } from "react";
import { View, useWindowDimensions } from "react-native";
import { fonts, useTheme } from "../design/theme";
import { Label } from "./ui";
export function SettingsCard({ children }: PropsWithChildren) {
  const { dark } = useTheme(),
    { width } = useWindowDimensions();
  return (
    <View
      style={{
        minWidth: 0,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: dark ? "#1e293b" : "#e5e7eb",
        backgroundColor: dark ? "#0f172a" : "#fff",
        padding: width < 640 ? 16 : 24,
        gap: 16,
      }}
    >
      {children}
    </View>
  );
}
export function SettingsCardTitle({ children }: PropsWithChildren) {
  const { dark } = useTheme();
  return (
    <Label
      accessibilityRole="header"
      style={{
        fontSize: 12,
        lineHeight: 16,
        fontFamily: fonts.semibold,
        textTransform: "uppercase",
        letterSpacing: 1.2,
        color: dark ? "#64748b" : "#9ca3af",
      }}
    >
      {children}
    </Label>
  );
}
export function SettingsHint({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  return (
    <Label
      style={{ fontSize: 12, lineHeight: 20, color: colors["text-muted"] }}
    >
      {children}
    </Label>
  );
}
