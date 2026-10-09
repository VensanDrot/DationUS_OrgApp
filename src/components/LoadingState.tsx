import { SkeletonBar } from "./SkeletonBar";
import { useShimmerMotion } from "../design/motion";
import { View } from "react-native";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
// Share one sweep across rows; reduced motion keeps static placeholders.
export function LoadingState({ rows = 3 }: { rows?: number }) {
  const shimmer = useShimmerMotion();
  const { colors } = useTheme(),
    t = useT();
  return (
    <View
      accessible
      accessibilityLabel={t("Loading…")}
      accessibilityState={{ busy: true }}
      style={{ gap: 12 }}
    >
      {Array.from({ length: rows }, (_, i) => (
        <View
          key={i}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            padding: 20,
            gap: 12,
          }}
        >
          <SkeletonBar width="48%" height={16} {...shimmer} />
          <SkeletonBar width="80%" height={12} {...shimmer} />
          <SkeletonBar width="64%" height={12} {...shimmer} />
        </View>
      ))}
    </View>
  );
}
