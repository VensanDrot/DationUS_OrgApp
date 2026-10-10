import { useEffect, useState } from "react";
import { Animated, Platform, Pressable, View } from "react-native";
import { useReducedMotion } from "../design/motion";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { Label } from "./ui";
export function WorkspaceModeSwitch({
  value,
  onChange,
}: {
  value: "management" | "worker";
  onChange: (v: "management" | "worker") => void;
}) {
  const { dark, colors } = useTheme(),
    t = useT(),
    reduced = useReducedMotion(),
    [width, setWidth] = useState(0),
    [progress] = useState(() => new Animated.Value(value === "worker" ? 1 : 0));
  useEffect(() => {
    if (reduced) {
      progress.setValue(value === "worker" ? 1 : 0);
      return;
    }
    const animation = Animated.spring(progress, {
      toValue: value === "worker" ? 1 : 0,
      stiffness: 440,
      damping: 36,
      mass: 1,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [value, progress, reduced]);
  return (
    <View
      accessibilityLabel={t("Workspace view")}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        margin: 8,
        marginBottom: 0,
        padding: 4,
        borderRadius: 12,
        backgroundColor: dark ? "#1e293b" : "#f3f4f6",
        flexDirection: "row",
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 4,
          top: 4,
          bottom: 4,
          width: Math.max(0, (width - 8) / 2),
          borderRadius: 8,
          backgroundColor: dark ? "#334155" : "#fff",
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, Math.max(0, (width - 8) / 2)],
              }),
            },
          ],
        }}
      />
      {(["management", "worker"] as const).map((mode) => (
        <Pressable
          key={mode}
          accessibilityRole="button"
          accessibilityState={{ selected: value === mode }}
          aria-pressed={value === mode}
          onPress={() => {
            if (mode !== value) onChange(mode);
          }}
          style={{
            flex: 1,
            minHeight: 32,
            paddingHorizontal: 8,
            paddingVertical: 6,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Label
            style={{
              fontSize: 12,
              fontFamily: fonts.semibold,
              color: value === mode ? colors.text : colors["text-muted"],
            }}
          >
            {t(mode === "worker" ? "My work" : "Management")}
          </Label>
        </Pressable>
      ))}
    </View>
  );
}
