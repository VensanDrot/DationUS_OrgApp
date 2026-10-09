import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, X } from "lucide-react-native";
import { useTheme, fonts } from "../design/theme";
import { useReducedMotion, motion } from "../design/motion";
import { useToast } from "../lib/toast";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { Label } from "./ui";

export function ToastHost() {
  const { notice, dismiss } = useToast();
  const orgId = useOrganization((s) =>
    s.mode === "worker" ? s.workerOrganization?.id : s.organization?.id,
  );
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useT();
  const reduce = useReducedMotion();
  const [screenReader, setScreenReader] = useState(true);
  const [progress] = useState(() => new Animated.Value(1));
  const [displayed, setDisplayed] = useState(notice);
  if (notice && notice !== displayed) setDisplayed(notice);
  useEffect(() => {
    let alive = true;
    let changed = false;
    const listener = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      (enabled) => {
        changed = true;
        setScreenReader(enabled);
      },
    );
    void AccessibilityInfo.isScreenReaderEnabled()
      .then((enabled) => {
        if (alive && !changed) setScreenReader(enabled);
      })
      .catch(() => {});
    return () => {
      alive = false;
      listener.remove();
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    // Keep it available to assistive technology until explicitly dismissed.
    if (notice.organizationId !== orgId) {
      dismiss(notice.id);
      return;
    }
    if (screenReader) return;
    const timer = setTimeout(
      () => dismiss(notice.id),
      Math.max(0, notice.expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [notice, orgId, screenReader, dismiss]);
  const message = notice ? t(notice.message) : "";
  useEffect(() => {
    if (message && notice?.organizationId === orgId && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message, notice?.id, notice?.organizationId, orgId]);
  const visible = !!notice && notice.organizationId === orgId;
  useEffect(() => {
    progress.stopAnimation();
    if (!displayed || displayed.organizationId !== orgId) return;
    if (visible) progress.setValue(reduce ? 1 : 0);
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduce ? 0 : motion.toast,
      easing: Easing.bezier(0, 0, 0.58, 1),
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setDisplayed(null);
    });
    return () => animation.stop();
  }, [notice?.id, displayed, visible, orgId, progress, reduce]);
  if (!displayed || displayed.organizationId !== orgId) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: insets.top + 12,
        left: insets.left + 16,
        right: insets.right + 16,
        alignItems: "flex-end",
        zIndex: 9999,
      }}
    >
      <Animated.View
        style={{
          width: "100%",
          maxWidth: 384,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          padding: 12,
          backgroundColor: colors.surface,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          opacity: progress,
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.98, 1],
              }),
            },
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [24, 0],
              }),
            },
          ],
        }}
      >
        <View
          accessible={false}
          style={{
            padding: 8,
            backgroundColor: colors["success-subtle"],
            borderRadius: 8,
          }}
        >
          <CheckCircle2 size={18} color={colors.success} />
        </View>
        <Label
          accessibilityLiveRegion="polite"
          style={{ flex: 1, fontFamily: fonts.semibold }}
        >
          {t(displayed.message)}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Dismiss notification")}
          disabled={!visible}
          onPress={() => dismiss(displayed.id)}
          style={{
            minWidth: 44,
            minHeight: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} color={colors["text-muted"]} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
