import { useEffect, useState, type ReactNode } from "react";
import { Animated, Pressable, View, Platform } from "react-native";
import { useReducedMotion } from "../design/motion";
import { Label } from "./ui";
import { useTheme } from "../design/theme";
/** Mirrors Org Switch dimensions and spring, with a larger accessible touch target. */
export function ToggleField({
  label,
  value,
  onChange,
  disabled = false,
  description,
  leading,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  description?: string;
  leading?: ReactNode;
}) {
  const { colors } = useTheme(),
    reduced = useReducedMotion(),
    [position] = useState(() => new Animated.Value(value ? 24 : 2));
  useEffect(() => {
    position.stopAnimation();
    if (reduced) position.setValue(value ? 24 : 2);
    else
      Animated.spring(position, {
        toValue: value ? 24 : 2,
        stiffness: 620,
        damping: 38,
        mass: 1,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    return () => position.stopAnimation();
  }, [position, reduced, value]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      aria-checked={value}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={{
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {leading ? <View style={{alignSelf:"center",flexShrink:0}}>{leading}</View> : null}
      <View style={{flex:1,minWidth:0,gap:4}}><Label style={{fontSize:14,fontWeight:description ? "500" : "400"}}>{label}</Label>
      {description ? <Label style={{fontSize:12,lineHeight:20,color:colors["text-muted"]}}>{description}</Label> : null}</View>
      <View
        style={{
          flexShrink: 0,
          width: 44,
          height: 24,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: value ? colors.brand : colors.border,
          backgroundColor: value ? colors.brand : colors["surface-muted"],
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            top: 2,
            left: 0,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: "#fff",
            transform: [{ translateX: position }],
          }}
        />
      </View>
    </Pressable>
  );
}
