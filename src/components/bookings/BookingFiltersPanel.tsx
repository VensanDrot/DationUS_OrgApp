import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, Pressable, View } from "react-native";
import { ChevronDown, SlidersHorizontal } from "lucide-react-native";
import { useReducedMotion, motion } from "../../design/motion";
import { useTheme } from "../../design/theme";
import { Label, Muted } from "../ui";

export function BookingFiltersPanel({ open, onToggle, title, summary, children }: {
  open: boolean; onToggle: () => void; title: string; summary: string; children: ReactNode;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(open ? 1 : 0));
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0, duration: reduced ? 0 : motion.page,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [open, reduced, progress]);
  return <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface, overflow: "hidden" }}>
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }} onPress={onToggle}
      style={{ minHeight: 48, padding: 12, flexDirection: "row", alignItems: "center", gap: 8 }}>
      <SlidersHorizontal size={16} color={colors["text-muted"]} />
      <Label style={{ fontWeight: "600" }}>{title}</Label>
      <Muted style={{ marginLeft: "auto", flexShrink: 1, fontSize: 12 }}>{summary}</Muted>
      <Animated.View style={{ transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] }) }] }}>
        <ChevronDown size={16} color={colors["text-muted"]} />
      </Animated.View>
    </Pressable>
    <Animated.View pointerEvents={open ? "auto" : "none"} accessibilityElementsHidden={!open} importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      style={{ overflow: "hidden", height: progress.interpolate({ inputRange: [0, 1], outputRange: [0, height] }), opacity: progress }}>
      <View onLayout={event => setHeight(event.nativeEvent.layout.height)} style={{ position: "absolute", left: 0, right: 0, padding: 16, gap: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
        {children}
      </View>
    </Animated.View>
  </View>;
}
