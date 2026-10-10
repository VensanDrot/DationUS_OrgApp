import { useContext, useLayoutEffect, useRef, type ReactNode } from "react";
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
    { height } = useWindowDimensions(),
    overlay = useOverlayMotion("dialog"),
    t = useT();
  const presence = useContext(SheetPresenceContext);
  const wasExiting = useRef(false);
  const { enter, exit } = overlay;
  const exiting = presence?.exiting ?? false;
  const complete = presence?.complete;
  useLayoutEffect(() => {
    if (exiting && complete) exit(complete, true);
    else if (wasExiting.current) enter();
    wasExiting.current = exiting;
  }, [exiting, complete, enter, exit]);
  const dismiss = (after?: () => void) => {
    if (!busy && !exiting)
      overlay.exit(() => {
        onClose();
        after?.();
      });
  };
  const close = () => {
    if (busy || exiting) return;
    if (beforeClose) beforeClose(dismiss);
    else dismiss();
  };
  return (
    <Modal
      transparent
      visible
      animationType="none"
      onShow={overlay.enter}
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        pointerEvents={exiting || overlay.isClosing ? "none" : "auto"}
        accessibilityElementsHidden={exiting || overlay.isClosing}
        importantForAccessibility={
          exiting || overlay.isClosing ? "no-hide-descendants" : "auto"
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
          style={{
            width: "100%",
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
              padding: 20,
              gap: 12,
            }}
          >
            <Label
              style={{ fontFamily: fonts.semibold, fontSize: 18, flex: 1 }}
            >
              {title}
            </Label>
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
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 20 }}
          >
            {typeof children === "function" ? children(dismiss) : children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
