import { appLinkReturn } from "../lib/appLink";
import { useAutomaticBiometricSignIn } from "../hooks/useAutomaticBiometricSignIn";
import { isBiometricOfferSnoozed } from "../lib/biometricOfferPreference";
import { BiometricSignInOffer } from "../components/BiometricSignInOffer";
import { usePendingInvite } from "../lib/pendingInvite";
import { useRef, useState } from "react";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { isAxiosError } from "axios";
import { View, Pressable, ActivityIndicator } from "react-native";
import { Eye, EyeOff, Check, ArrowRight, Fingerprint } from "lucide-react-native";
import { AuthLayout } from "../components/AuthLayout";
import { Muted, Button, Label } from "../components/ui";
import { Field } from "../components/Field";
import { useT } from "../lib/i18n";
import { signIn, useSession, errorText, unlockWithBiometrics, supportsBiometrics } from "../lib/session";
import { fonts, useTheme } from "../design/theme";
export default function Login() {
  const t = useT();
  const {notice, returnTo} = useLocalSearchParams<{notice?:string;returnTo?:string}>();
  const pendingInvite = usePendingInvite((s) => s.token);
  const { colors } = useTheme();
  const user = useSession((s) => s.user);
  const biometrics = useSession((s) => s.biometrics);
  const [offerForUser, setOfferForUser] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const flight = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [error, setError] = useState("");
  async function unlock() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setBiometricBusy(true);
    setError("");
    try {
      await unlockWithBiometrics();
      setPassword("");
      setCode("");
      setChallenge("");
    } catch (e) {
      setError(errorText(e, t("Unable to sign in. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
      setBiometricBusy(false);
    }
  }
  useAutomaticBiometricSignIn(unlock, busy || Boolean(email || password || challenge));
  if (user && offerForUser === user.id)
    return (
      <AuthLayout>
        <BiometricSignInOffer
          key={user.id}
          userId={user.id}
          onContinue={() => setOfferForUser(null)}
        />
      </AuthLayout>
    );
  // Session publication happens before signIn resolves. Keep this route mounted
  // until it has decided whether to offer biometric setup.
  if (user && busy)
    return <AuthLayout><Muted>{t("Signing in…")}</Muted></AuthLayout>;
  if (user)
    return (
      <Redirect
        href={
          pendingInvite
            ? { pathname: "/invite/[token]", params: { token: pendingInvite } }
            : appLinkReturn(returnTo) ?? "/organizations"
        }
      />
    );
  async function submit() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await signIn({
        email: email.trim().toLowerCase(),
        password,
        remember_me: remember,
        ...(challenge ? { login_challenge: challenge, login_code: code } : {}),
      });
      setPassword("");
      setCode("");
      setChallenge("");
      const signedIn = useSession.getState();
      if (signedIn.user && !signedIn.biometrics && supportsBiometrics()) {
        const snoozed = await isBiometricOfferSnoozed(signedIn.user.id);
        const current = useSession.getState();
        if (!snoozed && current.user?.id === signedIn.user.id && !current.biometrics)
          setOfferForUser(signedIn.user.id);
      }
    } catch (e) {
      if (
        isAxiosError(e) &&
        e.response?.status === 428 &&
        e.response.data.code === "LOGIN_VERIFICATION_REQUIRED"
      ) {
        if (
          typeof e.response.data.challenge === "string" &&
          /^[A-Za-z0-9_-]{43}$/.test(e.response.data.challenge)
        ) {
          setChallenge(e.response.data.challenge);
          setCode("");
          return;
        }
      }
      setError(errorText(e, t("Unable to sign in. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return (
    <AuthLayout>
      <View style={{ gap: 4 }}>
        <Label
          accessibilityRole="header"
          style={{ fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 }}
        >
          {t("Welcome back")}
        </Label>
        <Label
          style={{ fontSize: 14, lineHeight: 20, color: colors["text-muted"] }}
        >
          {t("Sign in to your personal account to manage your businesses")}
        </Label>
      </View>
      <View style={{ gap: 20 }}>
        {notice === "email" || notice === "password" || notice === "sessions" ? <Muted>{t(notice === "email" ? "Sign in with your current email address to continue." : notice === "password" ? "Password updated. Sign in with your new password." : "Sign in again to continue.")}</Muted> : null}
        {error ? (
          <View
            style={{
              padding: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.danger,
              backgroundColor: colors["danger-subtle"],
            }}
          >
            <Label
              accessibilityRole="alert"
              style={{ fontSize: 14, color: colors.danger }}
            >
              {error}
            </Label>
          </View>
        ) : null}
        <Field
          label={t("Email address")}
          placeholder="you@company.com"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setChallenge("");
            setCode("");
            setError("");
          }}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          editable={!busy}
        />
        <View style={{ gap: 6 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <Label style={{ fontSize: 14, color: colors["text-muted"] }}>
              {t("Password")}
            </Label>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/forgot-password")}
              hitSlop={8}
            >
              <Label
                style={{
                  fontSize: 14,
                  fontFamily: fonts.medium,
                  color: colors.brand,
                }}
              >
                {t("Forgot password?")}
              </Label>
            </Pressable>
          </View>
          <View>
            <Field
              label={t("Password")}
              hideLabel
              placeholder="••••••••"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setChallenge("");
                setCode("");
                setError("");
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              editable={!busy}
              style={{ paddingRight: 48 }}
              onSubmitEditing={() => {
                if (
                  email.trim() &&
                  password &&
                  !busy &&
                  (!challenge || code.length === 6)
                )
                  void submit();
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(
                showPassword ? "Hide password" : "Show password",
              )}
              onPress={() => setShowPassword((v) => !v)}
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {showPassword ? (
                <EyeOff size={16} color={colors["text-subtle"]} />
              ) : (
                <Eye size={16} color={colors["text-subtle"]} />
              )}
            </Pressable>
          </View>
        </View>
        <Pressable
          accessibilityRole="checkbox"
          aria-checked={remember}
          accessibilityState={{ checked: remember }}
          disabled={busy}
          onPress={() => setRemember((v) => !v)}
          style={{
            minHeight: 28,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <View
            style={{
              width: 16,
              height: 16,
              borderRadius: 3,
              borderWidth: 1,
              borderColor: remember ? "#4f46e5" : colors["border-strong"],
              backgroundColor: remember ? "#4f46e5" : colors.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {remember ? <Check size={12} color="white" /> : null}
          </View>
          <Label
            style={{ fontSize: 14, color: colors["text-muted"], flexShrink: 1 }}
          >
            {t("Remember me for 30 days")}
          </Label>
        </Pressable>
        {challenge ? (
          <View style={{ gap: 12 }}>
            <Muted>
              {t(
                "For your security, check your email for a sign-in code if your credentials are correct. You can also reset your password.",
              )}
            </Muted>
            <Field
              label={t("Email verification code")}
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, ""))}
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="one-time-code"
              editable={!busy}
            />
            <Button
              secondary
              disabled={busy}
              label={t("Start again")}
              onPress={() => {
                setChallenge("");
                setCode("");
                setError("");
              }}
            />
          </View>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "stretch", gap: 12 }}>
          <Button
            label={t("Sign in")}
            trailing={<ArrowRight size={16} color="white" />}
            loading={busy && !biometricBusy}
            disabled={busy || !email.trim() || !password || Boolean(challenge && code.length !== 6)}
            style={{ flex: 1 }}
            onPress={submit}
          />
          {biometrics ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Sign in with biometrics")}
              accessibilityState={{ disabled: busy, busy: biometricBusy }}
              disabled={busy}
              onPress={unlock}
              style={({ pressed }) => ({
                width: 52,
                minHeight: 44,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors["border-strong"],
                backgroundColor: pressed ? colors["surface-hover"] : colors.surface,
                alignItems: "center",
                justifyContent: "center",
                opacity: busy && !biometricBusy ? 0.5 : 1,
              })}
            >
              {biometricBusy ? <ActivityIndicator color={colors.brand} /> : <Fingerprint size={25} color={colors.brand} />}
            </Pressable>
          ) : null}
        </View>
      </View>
      <Label
        style={{
          fontSize: 14,
          textAlign: "center",
          color: colors["text-muted"],
        }}
      >
        {t("Don't have an account?")}{" "}
        <Label
          accessibilityRole="link"
          onPress={() => router.push("/register")}
          style={{
            fontSize: 14,
            fontFamily: fonts.semibold,
            color: colors.brand,
          }}
        >
          {t("Create one")}
        </Label>
      </Label>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <Label
          accessibilityRole="link"
          onPress={() =>
            router.push({
              pathname: "/legal/[document]",
              params: { document: "terms" },
            })
          }
          style={{ fontSize: 12, color: colors["text-muted"] }}
        >
          {t("Terms of Use")}
        </Label>
        <Label style={{ fontSize: 12, color: colors["text-muted"] }}>·</Label>
        <Label
          accessibilityRole="link"
          onPress={() =>
            router.push({
              pathname: "/legal/[document]",
              params: { document: "privacy" },
            })
          }
          style={{ fontSize: 12, color: colors["text-muted"] }}
        >
          {t("Privacy Policy")}
        </Label>
      </View>
    </AuthLayout>
  );
}
