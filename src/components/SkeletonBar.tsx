import { useId, useState } from "react";
import { Animated, View, type DimensionValue } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useTheme } from "../design/theme";
export function SkeletonBar({
  width,
  height,
  progress,
  reduced,
}: {
  width: DimensionValue;
  height: number;
  progress: Animated.Value;
  reduced: boolean;
}) {
  const { colors } = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [measured, setMeasured] = useState(0);
  return (
    <View
      onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
      style={{
        width,
        height,
        borderRadius: 4,
        overflow: "hidden",
        backgroundColor: colors["surface-muted"],
      }}
    >
      {!reduced && measured > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-measured, measured],
                }),
              },
            ],
          }}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop
                  offset="0%"
                  stopColor={colors["surface-muted"]}
                  stopOpacity={0}
                />
                <Stop offset="50%" stopColor={colors["surface-hover"]} />
                <Stop
                  offset="100%"
                  stopColor={colors["surface-muted"]}
                  stopOpacity={0}
                />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
