import { useReducedMotion, EnterMotion } from "../design/motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  View,
  Pressable,
  Animated,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Inbox } from "lucide-react-native";
import { Label, Muted, Button } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
export function PageHeader({
  title,
  description,
  actions,
  dashboard = false,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  dashboard?: boolean;
}) {
  const [availableWidth, setAvailableWidth] = useState(0);
  const { fontScale, width } = useWindowDimensions();
  const wide =
    availableWidth >= (dashboard ? 600 : 1180) * Math.max(1, fontScale);
  return (
    <View
      onLayout={(e) => setAvailableWidth(e.nativeEvent.layout.width)}
      style={{
        gap: 12,
        minWidth: 0,
        flexDirection: wide ? "row" : "column",
        alignItems: wide ? "center" : "stretch",
      }}
    >
      <View style={{ gap: 4, ...(wide ? { flex: 1 } : {}) }}>
        <Label
          accessibilityRole="header"
          style={{
            fontFamily: dashboard ? fonts.semibold : fonts.bold,
            fontSize: fontScale > 1.4 ? 18 : dashboard || width >= 640 ? 24 : 20,
            lineHeight: fontScale > 1.4 ? 26 : dashboard || width >= 640 ? 32 : 28,
            letterSpacing: -0.4,
          }}
        >
          {title}
        </Label>
        {description ? <Muted>{description}</Muted> : null}
      </View>
      {actions ? (
        <View
          style={{
            flexDirection: dashboard && !wide ? "column" : "row",
            ...(dashboard && !wide ? {width:"100%" as const} : {}),
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {actions}
        </View>
      ) : null}
    </View>
  );
}
export function EmptyState({
  title,
  description,
  icon,
  children,
  paddingVertical = 64,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  paddingVertical?: number;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <EnterMotion
      duration={250}
      style={{
        paddingVertical,
        paddingHorizontal: 16,
        gap: 8,
        alignItems: "center",
      }}
    >
      <EnterMotion
        duration={350}
        delay={50}
        scale={0.85}
        offset={0}
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          backgroundColor: colors["surface-soft"],
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 8,
        }}
      >
        {icon ?? <Inbox size={24} color={colors["text-subtle"]} />}
      </EnterMotion>
      <Label
        style={{
          fontFamily: fonts.semibold,
          fontSize: 16,
          textAlign: "center",
        }}
      >
        {title}
      </Label>
      {description ? (
        <Label
          style={{
            color: colors["text-muted"],
            textAlign: "center",
            fontSize: 14,
            lineHeight: 21,
            maxWidth: 320,
          }}
        >
          {description}
        </Label>
      ) : null}
      {children}
    </EnterMotion>
  );
}
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const t = useT();
  return (
    <View style={{ gap: 12, padding: 20 }}>
      <Label accessibilityRole="alert">{message}</Label>
      <Button secondary label={t("Try again")} onPress={onRetry} />
    </View>
  );
}
export function Tabs<T extends string>({
  value,
  onChange,
  items,
  bordered = true,
  compact = false,
}: {
  value: T;
  bordered?: boolean;
  compact?: boolean;
  onChange: (value: T) => void;
  items: { value: T; label: string; count?: number; icon?: ReactNode }[];
}) {
  const { colors } = useTheme(),
    reduced = useReducedMotion();
  const [layouts, setLayouts] = useState<
    Record<string, { x: number; width: number }>
  >({});
  const [indicator] = useState(() => ({
    x: new Animated.Value(0),
    width: new Animated.Value(0),
  }));
  const scroll = useRef<ScrollView>(null);
  const [viewport, setViewport] = useState(0);
  const selected = layouts[value];
  const indicatorReady = useRef(false);
  useEffect(() => {
    if (selected && viewport > 0)
      scroll.current?.scrollTo({
        x: Math.max(0, selected.x - (viewport - selected.width) / 2),
        animated: !reduced,
      });
  }, [selected, viewport, reduced]);
  useEffect(() => {
    if (!selected) return;
    indicator.x.stopAnimation();
    indicator.width.stopAnimation();
    if (reduced || !indicatorReady.current) {
      indicatorReady.current = true;
      indicator.x.setValue(selected.x);
      indicator.width.setValue(selected.width);
      return;
    }
    const animation = Animated.parallel([
      Animated.spring(indicator.x, {
        toValue: selected.x,
        stiffness: 500,
        damping: 40,
        mass: 1,
        useNativeDriver: false,
      }),
      Animated.spring(indicator.width, {
        toValue: selected.width,
        stiffness: 500,
        damping: 40,
        mass: 1,
        useNativeDriver: false,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [indicator, reduced, selected]);
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      onLayout={(event) => setViewport(event.nativeEvent.layout.width)}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: "row",
          flexGrow: 1,
          ...(compact?{width:"100%" as const}:{}),
          borderBottomWidth: bordered ? 1 : 0,
          borderColor: colors.border,
          gap: 4,
        }}
      >
        {items.map((item) => (
          <Pressable
            key={item.value}
            onLayout={({ nativeEvent: { layout } }) =>
              setLayouts((old) =>
                old[item.value]?.x === layout.x &&
                old[item.value]?.width === layout.width
                  ? old
                  : {
                      ...old,
                      [item.value]: { x: layout.x, width: layout.width },
                    },
              )
            }
            accessibilityRole="tab"
            accessibilityState={{ selected: value === item.value }}
            aria-selected={value === item.value}
            onPress={() => onChange(item.value)}
            style={{
              flexShrink: compact?1:0,
              ...(compact?{flex:1,minWidth:0}:{}),
              flexDirection: "row",
              alignItems: "center",
              justifyContent: compact?"center":"flex-start",
              gap: 8,
              paddingHorizontal: compact?8:16,
              minHeight: 44,
              paddingVertical: 12,
              borderBottomWidth: 2,
              borderBottomColor: "transparent",
            }}
          >
            {!compact && item.icon}
            <Label
              style={{
                fontFamily: fonts.medium,
                fontSize: 14,
                lineHeight: 20,
                ...(compact?{flexShrink:1,textAlign:"center" as const}:{}),
                color:
                  value === item.value ? colors.text : colors["text-subtle"],
              }}
            >
              {item.label}
              {item.count === undefined ? "" : ` (${item.count})`}
            </Label>
          </Pressable>
        ))}
        {selected && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              height: 2,
              borderRadius: 1,
              backgroundColor: colors.text,
              width: indicator.width,
              transform: [{ translateX: indicator.x }],
            }}
          />
        )}
      </View>
    </ScrollView>
  );
}
