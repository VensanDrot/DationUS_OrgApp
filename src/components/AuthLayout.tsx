import { useState, type PropsWithChildren } from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Pattern,
  Circle,
  SvgXml,
} from "react-native-svg";
import {
  Languages,
  Sun,
  Moon,
  Check,
  CalendarCheck,
  Users,
  BarChart3,
  Mail,
  KeyRound,
  CheckCircle2,
} from "lucide-react-native";
import { Label } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { logoXml } from "../design/logo";
import { usePreferences, type Locale } from "../lib/preferences";
import { useT } from "../lib/i18n";
export function AuthLayout({
  children,
  variant = "login",
}: PropsWithChildren<{
  variant?: "login" | "register" | "recovery" | "setup" | "verification";
}>) {
  const { width } = useWindowDimensions();
  const wide =
    width >= 1024 && variant !== "setup" && variant !== "verification";
  const { colors, dark } = useTheme();
  const t = useT();
  const prefs = usePreferences();
  const [languages, setLanguages] = useState(false);
  const wordmark = (white = false) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <SvgXml xml={logoXml} width={wide ? 36 : 32} height={wide ? 36 : 32} />
      <Label
        style={{
          fontFamily: fonts.bold,
          fontSize: 17,
          letterSpacing: -0.3,
          color: white ? "#fff" : colors.text,
        }}
      >
        Dation
      </Label>
    </View>
  );
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        backgroundColor:
          variant === "setup" ? colors.page : dark ? colors.page : "#fff",
      }}
    >
      {wide ? (
        <View
          style={{
            width: "52%",
            padding: 48,
            justifyContent: "space-between",
            overflow: "hidden",
          }}
        >
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#4f46e5" />
                <Stop offset="0.5" stopColor="#4338ca" />
                <Stop offset="1" stopColor="#5b21b6" />
              </LinearGradient>
              <Pattern
                id="dots"
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <Circle cx="1" cy="1" r="1" fill="white" opacity="0.1" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#brand)" />
            <Rect width="100%" height="100%" fill="url(#dots)" />
          </Svg>
          {wordmark(true)}
          <View style={{ gap: 32 }}>
            <View style={{ gap: 16 }}>
              <Label
                style={{
                  fontFamily: fonts.bold,
                  fontSize: 36,
                  lineHeight: 44,
                  color: "white",
                }}
              >
                {t(
                  variant === "register"
                    ? "One account,"
                    : variant === "recovery"
                      ? "A fresh start."
                      : "Run your business,",
                )}{" "}
                {"\n"}
                <Label
                  style={{
                    fontFamily: fonts.bold,
                    fontSize: 36,
                    lineHeight: 44,
                    color: "#c7d2fe",
                  }}
                >
                  {t(
                    variant === "register"
                      ? "all your businesses."
                      : variant === "recovery"
                        ? "Right where you left off."
                        : "effortlessly.",
                  )}
                </Label>
              </Label>
              <Label
                style={{
                  fontSize: 18,
                  lineHeight: 28,
                  color: "#c7d2fe",
                  maxWidth: 384,
                }}
              >
                {t(
                  variant === "register"
                    ? "Create your personal account. Then add your business, invite staff, and start taking bookings."
                    : variant === "recovery"
                      ? "Get back to your team, your bookings, and your business."
                      : "Manage bookings, staff, and multiple locations — all in one place.",
                )}
              </Label>
            </View>
            <View style={{ gap: 16 }}>
              {(variant === "register"
                ? [
                    [
                      CheckCircle2,
                      "Step 1 — Create your personal account here",
                    ],
                    [CheckCircle2, "Step 2 — Verify your email address"],
                    [CheckCircle2, "Step 3 — Add a profile photo"],
                  ]
                : variant === "recovery"
                  ? [
                      [Mail, "Find your account"],
                      [KeyRound, "Verify your email"],
                      [Check, "Choose a new password"],
                    ]
                  : [
                      [CalendarCheck, "Smart booking management"],
                      [Users, "Staff scheduling & tracking"],
                      [BarChart3, "Revenue & analytics dashboard"],
                    ]
              ).map(([Icon, text]) => {
                const Glyph = Icon as typeof Users;
                return (
                  <View
                    key={String(text)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 12,
                        backgroundColor: "#ffffff1a",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Glyph size={16} color="white" />
                    </View>
                    <Label
                      style={{
                        fontFamily: fonts.medium,
                        fontSize: 14,
                        color: "#ffffffe6",
                      }}
                    >
                      {t(String(text))}
                    </Label>
                  </View>
                );
              })}
            </View>
          </View>
          <Label style={{ fontSize: 14, color: "#a5b4fc" }}>
            © {new Date().getFullYear()} Dation ·{" "}
            {t("Built for US service businesses")}
          </Label>
        </View>
      ) : null}
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentInsetAdjustmentBehavior="never"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <View
              style={{
                paddingHorizontal: wide ? 40 : 24,
                paddingVertical: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                zIndex: 2,
                ...(variant === "setup"
                  ? {
                      backgroundColor: colors.surface,
                      borderBottomWidth: 1,
                      borderColor: colors.border,
                    }
                  : {}),
              }}
            >
              {!wide ? wordmark() : <View />}
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("Language")}
                  accessibilityState={{ expanded: languages }}
                  onPress={() => setLanguages((v) => !v)}
                  style={{
                    minHeight: 40,
                    paddingHorizontal: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Languages size={20} color={colors["text-muted"]} />
                  <Label
                    style={{
                      fontSize: 12,
                      fontFamily: fonts.semibold,
                      color: colors["text-muted"],
                    }}
                  >
                    {prefs.locale.toUpperCase()}
                  </Label>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(dark ? "Light" : "Dark")}
                  onPress={() => prefs.setMode(dark ? "light" : "dark")}
                  style={{
                    width: 40,
                    height: 40,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {dark ? (
                    <Sun size={20} color={colors["text-muted"]} />
                  ) : (
                    <Moon size={20} color={colors["text-muted"]} />
                  )}
                </Pressable>
              </View>
            </View>
            {languages ? (
              <View
                style={{
                  marginHorizontal: 24,
                  padding: 8,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  alignSelf: "flex-end",
                  width: 180,
                }}
              >
                {(
                  [
                    ["en", "English"],
                    ["es", "Español"],
                    ["ru", "Русский"],
                  ] as [Locale, string][]
                ).map(([locale, label]) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: prefs.locale === locale }}
                    key={locale}
                    onPress={() => {
                      prefs.setLocale(locale);
                      setLanguages(false);
                    }}
                    style={{
                      padding: 12,
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <Label>{label}</Label>
                    {prefs.locale === locale ? (
                      <Check size={18} color={colors.brand} />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View
              style={{
                flexGrow: 1,
                justifyContent: variant === "setup" ? "flex-start" : "center",
                alignItems: "center",
                paddingHorizontal: wide ? 64 : 24,
                paddingVertical: 40,
              }}
            >
              <View style={{ width: "100%", maxWidth: 400, gap: 32 }}>
                {children}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
