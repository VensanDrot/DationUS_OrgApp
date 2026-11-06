import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Platform, Pressable, View, useWindowDimensions } from "react-native";
import { useReducedMotion } from "../design/motion";
import { useTheme, fonts } from "../design/theme";
import { Label } from "./ui";
type SegmentLayout = { x: number; width: number };
export function SegmentedControl<T extends string>({
  value,
  onChange,
  label,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  label: string;
  options: { value: T; label: string; icon?: ReactNode }[];
}) {
  const { colors } = useTheme(), reduced = useReducedMotion();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.4;
  const [layouts, setLayouts] = useState<Record<string, SegmentLayout>>({});
  const [x] = useState(() => new Animated.Value(0));
  const previous = useRef<{ value: T; width: number } | null>(null);
  const selected = options.some(option => option.value === value) ? layouts[value] : undefined;
  useEffect(() => {
    x.stopAnimation();
    if (stacked || !selected) return;
    // Geometry changes (resize, translated labels, font scaling) snap into place;
    // only a selection change should slide the highlight between buttons.
    if (reduced || !previous.current || previous.current.value === value || previous.current.width !== selected.width) {
      x.setValue(selected.x);
    } else {
      const animation = Animated.spring(x, {
        toValue: selected.x,
        stiffness: 500,
        damping: 38,
        useNativeDriver: Platform.OS !== "web",
      });
      animation.start();
    }
    previous.current = { value, width: selected.width };
    return () => x.stopAnimation();
  }, [value, selected?.x, selected?.width, reduced, x, selected, stacked]);
  return (
    <View accessibilityLabel={label} style={{
      padding: 4,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      backgroundColor: colors.surface,
    }}>
      <View style={{ flexDirection: stacked ? "column" : "row" }}>
        {selected && !stacked ? <Animated.View pointerEvents="none" style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: selected.width,
          borderRadius: 8,
          backgroundColor: colors["surface-hover"],
          transform: [{ translateX: x }],
        }}/> : null}
        {options.map(option => (
          <Pressable key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: value === option.value }}
            aria-pressed={value === option.value}
            onLayout={({ nativeEvent: { layout } }) => setLayouts(current => {
              const old = current[option.value];
              if (old?.x === layout.x && old.width === layout.width) return current;
              return { ...current, [option.value]: { x: layout.x, width: layout.width } };
            })}
            onPress={() => onChange(option.value)}
            style={{
              flexGrow: stacked ? 0 : 1,
              flexShrink: 1,
              flexBasis: stacked ? "auto" : 0,
              borderRadius: 8,
              backgroundColor: stacked && value === option.value ? colors["surface-hover"] : "transparent",
              minWidth: 0,
              minHeight: 40,
              paddingHorizontal: 8,
              paddingVertical: 8,
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
              justifyContent: "center",
            }}>
            {option.icon}
            <Label style={{
              flexShrink: 1,
              textAlign: "center",
              fontFamily: fonts.semibold,
              color: value === option.value ? colors.text : colors["text-muted"],
            }}>{option.label}</Label>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
