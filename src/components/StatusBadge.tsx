import { View } from "react-native";
import { Label } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { statusTone } from "../lib/statusTone";
export function StatusBadge({ status }: { status: string }) {
  const { colors } = useTheme(),
    t = useT(),
    tone = statusTone(status);
  const color = tone === "neutral" ? colors["text-muted"] : colors[tone];
  return (
    <View
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor:
          tone === "neutral"
            ? colors["surface-soft"]
            : colors[`${tone}-subtle`],
      }}
    >
      <View
        accessible={false}
        style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }}
      />
      <Label
        style={{
          color,
          fontFamily: fonts.medium,
          fontSize: 12,
          lineHeight: 18,
        }}
      >
        {t(status) !== status ? t(status) : t(status.charAt(0).toUpperCase() + status.slice(1).toLowerCase().replaceAll("_", " "))}
      </Label>
    </View>
  );
}
