import { useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SheetPresenceContext } from "./SheetPresence";
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  View,
  ScrollView,
  Animated,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { useOverlayMotion } from "../design/motion";
import { useTheme, fonts } from "../design/theme";
import { Label } from "./ui";
import { useT } from "../lib/i18n";
export function Sheet({
  title,
  onClose,
  busy = false,
  beforeClose,
  children,
}: {
  title: string;
  onClose: () => void;
  busy?: boolean;
  beforeClose?: (dismiss: (after?: () => void) => void) => void;
  children: ReactNode | ((dismiss: (after?: () => void) => void) => ReactNode);
}) {
  const { colors } = useTheme(),
    insets = useSafeAreaInsets(),
    { height, fontScale } = useWindowDimensions(),
    overlay = useOverlayMotion("dialog"),
    t = useT();
  const presence = useContext(SheetPresenceContext);
  const wasExiting = useRef(false);
  const [visible, setVisible] = useState(true);
  const [waiting, setWaiting] = useState(false);
  const afterDismiss = useRef<(() => void) | null>(null);
  const dismissing = useRef(false);
  const mounted = useRef(true);
  const dismissTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (dismissTimeout.current) clearTimeout(dismissTimeout.current);
      // An unrelated unmount cancels the handoff; never open stale UI afterward.
      afterDismiss.current = null;
    };
  }, []);
  const finishDismiss = () => {
    if (dismissTimeout.current) clearTimeout(dismissTimeout.current);
    dismissTimeout.current = null;
    const finish = afterDismiss.current;
    afterDismiss.current = null;
    dismissing.current = false;
    setWaiting(false);
    finish?.();
  };
  const { enter, exit } = overlay;
  const exiting = presence?.exiting ?? false;
  const complete = presence?.complete;
  useLayoutEffect(() => {
    if (exiting && complete) exit(complete, true);
    else if (wasExiting.current) enter();
    wasExiting.current = exiting;
  }, [exiting, complete, enter, exit]);
  const dismiss = (after?: () => void) => {
    if (!busy && !exiting && !dismissing.current) {
      dismissing.current = true;
      overlay.exit(() => {
        if (!mounted.current) return;
        if (Platform.OS === "ios" && after) {
          // Present the next native modal only after UIKit dismisses this one.
          afterDismiss.current = () => { onClose(); after(); };
          setVisible(false);
          dismissTimeout.current = setTimeout(() => {
            dismissTimeout.current = null;
            if (!mounted.current || !afterDismiss.current) return;
            // Preserve the handoff for a late native dismissal; offer explicit cancellation.
            setWaiting(true);
          }, 1500);
        } else {
          dismissing.current = false;
          onClose();
          after?.();
        }
      });
    }
  };
  const close = () => {
    if (busy || exiting) return;
    if (beforeClose) beforeClose(dismiss);
    else dismiss();
  };
  const recovery = (
    <View style={{ padding: 16, gap: 12, backgroundColor: colors.surface }}>
      <Label accessibilityRole="alert">{t("The window is taking longer to close. Your action is still waiting. You can cancel it and try again.")}</Label>
      <Pressable accessibilityRole="button" onPress={() => {
        if (!afterDismiss.current) return;
        afterDismiss.current = null;
        dismissing.current = false;
        setWaiting(false);
        onClose();
      }} style={{ padding: 12 }}>
        <Label>{t("Cancel pending action")}</Label>
      </Pressable>
    </View>
  );
  const modal = (
    <Modal
      supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]}
      transparent
      visible={visible}
      onDismiss={finishDismiss}
      animationType="none"
      onShow={overlay.enter}
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        pointerEvents={!waiting && (exiting || overlay.isClosing) ? "none" : "auto"}
        accessibilityElementsHidden={!waiting && (exiting || overlay.isClosing)}
        importantForAccessibility={
          !waiting && (exiting || overlay.isClosing) ? "no-hide-descendants" : "auto"
        }
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 16,
          paddingTop: Math.max(16, insets.top),
          paddingBottom: Math.max(16, insets.bottom),
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            opacity: overlay.backdropProgress,
          }}
        />
        <Animated.View
          accessibilityViewIsModal
          accessibilityElementsHidden={waiting}
          pointerEvents={waiting ? "none" : "auto"}
          style={{
            width: "100%",
            // The keyboard reduces available height; shrink the card so its
            // scroll body stays inside the safe area instead of overflowing.
            flexShrink: 1,
            minHeight: 0,
            maxWidth: 512,
            alignSelf: "center",
            maxHeight: height - insets.top - insets.bottom - 32,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            opacity: overlay.progress,
            transform: [
              {
                scale: overlay.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [overlay.isClosing ? 0.96 : 0.95, 1],
                }),
              },
              {
                translateY: overlay.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [overlay.isClosing ? 6 : 8, 0],
                }),
              },
            ],
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              padding: fontScale > 1.4 ? 8 : 20,
              gap: 12,
            }}
          >
            {fontScale <= 1.4 && <Label
              style={{ fontFamily: fonts.semibold, fontSize: 18, flex: 1 }}
            >
              {title}
            </Label>}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Close")}
              disabled={busy}
              onPress={close}
              style={{ padding: 8 }}
            >
              <X size={20} color={colors["text-muted"]} />
            </Pressable>
          </View>
          <ScrollView
            style={{ flexShrink: 1, minHeight: 0 }}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={false}
            contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 20 }}
          >
            {fontScale > 1.4 && <Label accessibilityRole="header" style={{ fontFamily: fonts.semibold, fontSize: 14 }}>{title}</Label>}
            {/* Render props attach dismiss to event handlers; they do not call it during render. */}
            {/* eslint-disable-next-line react-hooks/refs */}
            {typeof children === "function" ? children(dismiss) : children}
          </ScrollView>
        </Animated.View>
        {/* iOS retains this native surface until onDismiss. Keep recovery above
            the faded panel, even if UIKit has not released the presenter. */}
        {waiting && <View accessibilityViewIsModal style={{ position: "absolute", inset: 0,
          paddingTop: Math.max(16, insets.top), paddingBottom: Math.max(16, insets.bottom),
          paddingHorizontal: 16, backgroundColor: "rgba(0,0,0,0.4)" }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
            <View style={{ width: "100%", maxWidth: 560 }}>{recovery}</View>
          </ScrollView>
        </View>}
      </KeyboardAvoidingView>
    </Modal>
  );
  return modal;
}
