import type { PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fonts, useTheme } from "../design/theme";
export function Label({ style, ...props }: TextProps) {
  const { colors } = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          color: colors.text,
          fontFamily: fonts.regular,
          fontSize: 15,
          lineHeight: 23,
        },
        style,
      ]}
    />
  );
}
export function Title({ children }: PropsWithChildren) {
  return (
    <Label
      accessibilityRole="header"
      style={{
        fontFamily: fonts.bold,
        fontSize: 30,
        lineHeight: 38,
        letterSpacing: -0.8,
      }}
    >
      {children}
    </Label>
  );
}
export function Muted({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  return <Label style={{ color: colors["text-muted"] }}>{children}</Label>;
}
export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Screen({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: colors.page }}
    >
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  loading?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: secondary ? colors["surface-soft"] : "#4f46e5",
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? colors.text : "#fff"} />
      ) : null}
      <Label
        style={{
          fontFamily: fonts.semibold,
          color: secondary ? colors.text : "#fff",
          textAlign: "center",
        }}
      >
        {label}
      </Label>
    </Pressable>
  );
}
export const styles = StyleSheet.create({
  screen: {
    padding: 20,
    gap: 24,
    maxWidth: 760,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 40,
  },
  card: { padding: 20, borderRadius: 20, borderWidth: 1, gap: 12 },
  button: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  section: { gap: 12 },
});
