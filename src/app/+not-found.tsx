import { SvgXml } from "react-native-svg";
import { logoXml } from "../design/logo";
import { View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { Screen, Button, Label } from "../components/ui";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { useSession } from "../lib/session";

export default function NotFound() {
  const t = useT();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const user = useSession((s) => s.user);
  const compact = width < 380;
  const home = () => router.replace(user ? "/" : "/login");
  return (
    <Screen maxWidth={760}>
      <View
        style={{
          minHeight: Math.min(680, Math.max(460, height - 220)),
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 36,
          paddingHorizontal: compact ? 0 : 16,
        }}
      >
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            marginBottom: 32,
          }}
        >
          <Label
            style={{
              fontFamily: fonts.bold,
              color: colors.brand,
              fontSize: compact ? 88 : 120,
              lineHeight: compact ? 106 : 144,
            }}
          >
            4
          </Label>
          <View
            style={{
              width: compact ? 80 : 104,
              height: compact ? 80 : 104,
              borderRadius: 60,
              backgroundColor: colors["brand-subtle"],
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SvgXml xml={logoXml} width={compact ? 48 : 64} height={compact ? 48 : 64} />
          </View>
          <Label
            style={{
              fontFamily: fonts.bold,
              color: colors.brand,
              fontSize: compact ? 88 : 120,
              lineHeight: compact ? 106 : 144,
            }}
          >
            4
          </Label>
        </View>
        <Label
          style={{
            color: colors.brand,
            fontSize: 12,
            fontFamily: fonts.semibold,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            marginBottom: 12,
            textAlign: "center",
          }}
        >
          {t("Page not found")}
        </Label>
        <Label
          accessibilityRole="header"
          style={{
            fontFamily: fonts.bold,
            fontSize: width < 640 ? 28 : 36,
            lineHeight: width < 640 ? 35 : 44,
            letterSpacing: -0.8,
            textAlign: "center",
          }}
        >
          {t("Let's get you back on track")}
        </Label>
        <Label
          style={{
            color: colors["text-muted"],
            textAlign: "center",
            maxWidth: 430,
            fontSize: 15,
            lineHeight: 25,
            marginTop: 16,
          }}
        >
          {t(
            "This page may have moved, or the link may be incorrect. There's still plenty you can do from home.",
          )}
        </Label>
        <View
          style={{
            marginTop: 28,
            width: "100%",
            maxWidth: 440,
            flexDirection: width < 480 ? "column" : "row",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Button
            label={t(user ? "Back to workspace" : "Sign in")}
            onPress={home}
            trailing={<ArrowRight size={18} color="#fff" />}
          />
          {router.canGoBack() && (
            <Button
              label={t("Go back")}
              variant="outline"
              leading={<ArrowLeft size={18} color={colors.text} />}
              onPress={() => (router.canGoBack() ? router.back() : home())}
            />
          )}
        </View>
        <View
          style={{
            maxWidth: 360,
            marginTop: 32,
            paddingTop: 24,
            borderTopWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Label
            style={{
              textAlign: "center",
              color: colors["text-muted"],
              fontSize: 12,
              lineHeight: 20,
            }}
          >
            {t(
              "Following a saved link? Check the address or open the page from the menu.",
            )}
          </Label>
        </View>
      </View>
    </Screen>
  );
}
