import { useEffect, useMemo, useRef, useState } from "react";
import { ScreenFooterContext } from "./ScreenFooter";
import { ScreenDragContext } from "./ScreenDragContext";
import { PageMotion, usePressMotion } from "../design/motion";
import type { PropsWithChildren, ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type TextProps,
  type ViewStyle,
  type StyleProp,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fonts, useTheme } from "../design/theme";
export function Label({ style, ...props }: TextProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const flattened = StyleSheet.flatten(style) ?? {};
  // Inter ships as separate static font faces. Native fontWeight alone does not
  // select those faces reliably on iOS; use the loaded face explicitly.
  const size = typeof flattened.fontSize === "number" ? flattened.fontSize : 14;
  // Larger numbers and headings must not inherit the 14px body line box.
  const lineHeight = ({10:14,11:16,12:16,14:20,16:24,18:28,20:28,24:32,28:36,30:36,32:40} as Record<number,number>)[size] ?? Math.ceil(size * 1.35);
  const explicitScale = Platform.OS === "ios" && props.allowFontScaling !== false;
  const scale = props.allowFontScaling === false ? 1 : props.maxFontSizeMultiplier && props.maxFontSizeMultiplier > 0
    ? Math.min(fontScale, props.maxFontSizeMultiplier) : fontScale;
  const weight = flattened.fontWeight;
  const family = flattened.fontFamily;
  const inter =
    !family || Object.values(fonts).includes(family as typeof fonts.regular);
  const weightedFace =
    weight === "bold" || Number(weight) >= 700
      ? fonts.bold
      : Number(weight) >= 600
        ? fonts.semibold
        : Number(weight) >= 500
          ? fonts.medium
          : fonts.regular;
  const fontStyle = inter
    ? {
        fontFamily: flattened.fontStyle === "italic" && (!weight || Number(weight) <= 400) ? fonts.italic : weight ? weightedFace : (family ?? fonts.regular),
        fontWeight: "normal" as const,
      }
    : {};
  return (
    <Text
      {...props}
      allowFontScaling={explicitScale ? false : props.allowFontScaling}
      style={[
        {
          color: colors.text,
          fontFamily: fonts.regular,
          fontSize: 14,
          lineHeight,
        },
        style,
        fontStyle,
        // Apply Dynamic Type to both glyphs and line boxes in the same render.
        // Native automatic scaling can retain stale measurements on live iOS
        // size changes. Explicit metrics preserve scaling and caller caps.
        explicitScale ? {
          fontSize: size * scale,
          lineHeight: (typeof flattened.lineHeight === "number" ? flattened.lineHeight : lineHeight) * scale,
        } : null,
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
        fontSize: 20,
        lineHeight: 28,
        letterSpacing: -0.5,
      }}
    >
      {children}
    </Label>
  );
}
export function Muted({ style, ...props }: TextProps) {
  const { colors } = useTheme();
  return <Label {...props} style={[{ color: colors["text-muted"] }, style]} />;
}
export function Card({
  children,
  style,
  title,
  description,
}: PropsWithChildren<{
  style?: ViewStyle;
  title?: string;
  description?: string;
}>) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          padding: width < 640 ? 16 : 24,
          gap: 16,
        },
        style,
      ]}
    >
      {title ? (
        <View style={{ gap: 4 }}>
          <Label
            style={{
              fontFamily: fonts.semibold,
              fontSize: 12,
              lineHeight: 16,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: colors["text-subtle"],
            }}
          >
            {title}
          </Label>
          {description ? (
            <Muted
              style={{
                fontSize: 12,
                lineHeight: 16,
                color: colors["text-subtle"],
              }}
            >
              {description}
            </Muted>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}
export function Screen({
  children,
  maxWidth = 1280,
  onScroll,
  onRefresh,
  refreshing = false,
  scrollTarget,
  keyboardShouldPersistTaps = "handled",
}: PropsWithChildren<{
  keyboardShouldPersistTaps?: "handled" | "always";
  scrollTarget?: { y: number; key: number };
  maxWidth?: number;
  onRefresh?: () => void;
  refreshing?: boolean;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}>) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const padding = width < 640 ? 12 : width < 1024 ? 20 : width < 1280 ? 24 : 32;
  const [footer, setFooter] = useState<ReactNode>(null);
  const screenRef = useRef<View>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const viewportRef = useRef<View>(null);
  useEffect(() => {
    if (scrollTarget)
      scrollRef.current?.scrollTo({ y: scrollTarget.y, animated: false });
  }, [scrollTarget]);
  const viewport = useRef({ top: 0, height: 0, content: 0, offset: 0 });
  const [dragging, setDragging] = useState(false);
  const releaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragLocked = useRef(false);
  useEffect(
    () => () => {
      if (releaseTimer.current) clearTimeout(releaseTimer.current);
    },
    [],
  );
  const dragController = useMemo(
    () => ({
      lock: (value: boolean) => {
        if (releaseTimer.current) clearTimeout(releaseTimer.current);
        if (value) {
          dragLocked.current = true;
          scrollRef.current?.setNativeProps({ scrollEnabled: false });
          setDragging(true);
        } else if (dragLocked.current) {
          // Do not hand the release velocity to the enclosing iOS ScrollView.
          // Keep it locked until the native touch-end event has been processed.
          releaseTimer.current = setTimeout(() => {
            scrollRef.current?.scrollTo({
              y: viewport.current.offset,
              animated: false,
            });
            dragLocked.current = false;
            scrollRef.current?.setNativeProps({ scrollEnabled: true });
            setDragging(false);
            releaseTimer.current = null;
          }, 100);
        }
      },
      edgeScroll: (pageY: number) => {
        const v = viewport.current;
        if (v.height <= 0 || !Number.isFinite(pageY)) return 0;
        const delta =
          pageY < v.top + 72 ? -8 : pageY > v.top + v.height - 72 ? 8 : 0;
        const next = Math.max(
          0,
          Math.min(Math.max(0, v.content - v.height), v.offset + delta),
        );
        const moved = next - v.offset;
        if (moved) {
          v.offset = next;
          scrollRef.current?.scrollTo({ y: next, animated: false });
        }
        return moved;
      },
    }),
    [],
  );
  return (
    <SafeAreaView
      ref={screenRef}
      onLayout={() => {
        // Keyboard coordinates are window-relative; this screen sits below the shell header.
        screenRef.current?.measureInWindow((_x, y) => setKeyboardOffset(y));
      }}
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: colors.page }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={keyboardOffset}
      >
        <ScreenFooterContext.Provider value={setFooter}>
          <ScreenDragContext.Provider value={dragController}>
            <View
              ref={viewportRef}
              style={{ flex: 1 }}
              onLayout={(event) => {
                viewport.current.height = event.nativeEvent.layout.height;
                viewportRef.current?.measureInWindow((_x, y) => {
                  viewport.current.top = y;
                });
              }}
            >
              <ScrollView
                ref={scrollRef}
                scrollEnabled={!dragging}
                onContentSizeChange={(_w, height) => {
                  viewport.current.content = height;
                }}
                refreshControl={
                  onRefresh ? (
                    <RefreshControl
                      refreshing={refreshing}
                      onRefresh={onRefresh}
                      tintColor={colors.brand}
                      colors={[colors.brand]}
                    />
                  ) : undefined
                }
                keyboardDismissMode="on-drag"
                automaticallyAdjustKeyboardInsets={false}
                contentContainerStyle={{ flexGrow: 1, alignItems: "stretch" }}
                contentInsetAdjustmentBehavior="never"
                onScroll={(event) => {
                  viewport.current.offset = event.nativeEvent.contentOffset.y;
                  onScroll?.(event);
                }}
                scrollEventThrottle={16}
                keyboardShouldPersistTaps={keyboardShouldPersistTaps}
              >
                <View
                  style={[
                    styles.screen,
                    { maxWidth: maxWidth + padding * 2, padding, paddingBottom: 40 },
                  ]}
                >
                  <PageMotion style={{ gap: 24, minWidth: 0 }}>
                    {children}
                  </PageMotion>
                </View>
              </ScrollView>
            </View>
          </ScreenDragContext.Provider>
          {footer ? (
            <ScrollView scrollEnabled={false} keyboardShouldPersistTaps="always" style={{flexGrow:0}}
              contentContainerStyle={{
                padding: 12,
                borderTopWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              {footer}
            </ScrollView>
          ) : null}
        </ScreenFooterContext.Provider>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Button({
  label,
  accessibilityLabel,
  selected,
  onPress,
  leading,
  trailing,
  secondary = false,
  variant,
  size = "md",
  loading = false,
  disabled = false,
  style,
  textColor,
}: {
  label: string;
  accessibilityLabel?: string;
  selected?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress: () => void;
  secondary?: boolean;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
}) {
  const { colors } = useTheme();
  const kind = variant ?? (secondary ? "secondary" : "primary");
  const press = usePressMotion(
    disabled || loading || !["primary", "danger"].includes(kind),
  );
  const solid = kind === "primary" || kind === "danger";
  const inactiveSolid = disabled && !loading && solid;
  const backgroundColor =
    inactiveSolid ? colors["surface-soft"] : kind === "primary"
      ? "#4f46e5"
      : kind === "danger"
        ? "#dc2626"
        : kind === "secondary"
          ? colors["surface-soft"]
          : "transparent";
  // Keep layout and Pressable's state callback off the Animated host. Native
  // Animated styles only own transforms, never button geometry or colors.
  return (
    <Animated.View
      style={[{ minWidth: 0, maxWidth: "100%" }, press.style, style]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: disabled || loading, busy: loading, selected }}
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        style={({ pressed }) => [
          styles.button,
          {
            minHeight: size === "lg" ? 48 : 44,
            paddingHorizontal: size === "sm" ? 12 : size === "lg" ? 24 : 16,
            paddingVertical: size === "sm" ? 8 : 10,
            backgroundColor:
              pressed && !solid ? colors["surface-hover"] : backgroundColor,
            borderWidth: kind === "outline" ? 1 : 0,
            borderColor: colors.border,
            opacity: pressed && !disabled && !loading ? 0.9 : 1,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={solid ? "#fff" : colors.text} />
        ) : (
          leading
        )}
        <Label
          style={{
            fontFamily: fonts.semibold,
            fontSize: size === "sm" ? 12 : size === "lg" ? 16 : 14,
            lineHeight: 20,
            flexShrink: 1,
            color: inactiveSolid ? colors.text : textColor ?? (solid ? "#fff" : colors.text),
            textAlign: "center",
          }}
        >
          {label}
        </Label>
        {trailing}
      </Pressable>
    </Animated.View>
  );
}
export const styles = StyleSheet.create({
  screen: {
    padding: 20,
    gap: 20,
    maxWidth: 1280,
    minWidth: 0,
    alignSelf: "flex-start",
    width: "100%",
    paddingBottom: 40,
  },
  card: { padding: 20, borderRadius: 16, borderWidth: 1, gap: 12 },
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
