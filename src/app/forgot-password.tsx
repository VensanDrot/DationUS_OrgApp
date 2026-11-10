import { Mail, KeyRound, Check } from "lucide-react-native";
import { useTheme } from "../design/theme";
import {OtpInput} from "../components/OtpInput";
import { View } from "react-native";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";
import { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import { Title, Muted, Label, Button } from "../components/ui";
import { Field } from "../components/Field";
import { api, errorText } from "../lib/session";
import { useT } from "../lib/i18n";
export default function ForgotPassword() {
  const t = useT();
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const flight = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const StageIcon = done || resetToken ? Check : challenge ? KeyRound : Mail;
  async function submit() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      if (!challenge) {
        const { data } = await api.post("/auth/password/request", {
          email: email.trim().toLowerCase(),
        });
        if (!mounted.current) return;
        setChallenge(data.challenge);
      } else if (!resetToken) {
        const { data } = await api.post("/auth/password/verify", {
          challenge,
          code,
        });
        if (!mounted.current) return;
        setResetToken(data.reset_token);
        setCode("");
      } else {
        if (password !== confirmation) {
          setError(t("Passwords do not match."));
          return;
        }
        await api.post("/auth/password/reset", {
          reset_token: resetToken,
          password,
        });
        if (!mounted.current) return;
        setPassword("");
        setConfirmation("");
        setResetToken("");
        setDone(true);
      }
    } catch (e) {
      if (mounted.current) setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <AuthLayout variant="recovery">
      <View style={{ gap: 12 }}>
      <View style={{ marginBottom: 12, width: 48, height: 48, borderRadius: 16, backgroundColor: colors["brand-subtle"], alignItems: "center", justifyContent: "center" }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <StageIcon size={24} color={colors.brand} />
      </View>
      {!done ? <Label style={{ color: colors.brand }}>{t("Step {{step}} of {{total}}", { step: !challenge ? 1 : !resetToken ? 2 : 3, total: 3 })}</Label> : null}
      <Title>
        {t(
          done
            ? "Password updated"
            : !challenge
              ? "Forgot your password?"
              : !resetToken
                ? "Check your inbox"
                : "Choose a new password",
        )}
      </Title>
      <Muted>
        {t(
          done
            ? "Sign in with your new password to continue. Other sessions have been signed out."
            : !challenge
              ? "Enter your verified email address to receive a password reset code."
              : !resetToken
                ? "If your account is eligible, a code is on its way. Check your spam folder, too."
                : "Email ownership is verified. Set your new password within five minutes.",
        )}
      </Muted>
      </View>
      {!done ? (
        <View style={{ gap: 20 }}>
          {!challenge ? (
            <Field
              label={t("Email address")}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!busy}
            />
          ) : !resetToken ? (
            <OtpInput
              label={t("Reset code")}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="one-time-code"
              editable={!busy}
            />
          ) : (
            <>
              <PasswordField
                label={t("New password")}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!busy}
              />
              <PasswordField
                label={t("Confirm new password")}
                value={confirmation}
                onChangeText={setConfirmation}
                secureTextEntry
                autoComplete="new-password"
                editable={!busy}
              />
            </>
          )}
          {error ? <Label accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Label> : null}
          <Button
            label={t(
              !challenge
                ? "Send reset code"
                : !resetToken
                  ? "Verify code"
                  : "Reset password",
            )}
            loading={busy}
            disabled={
              !email.trim() ||
              Boolean(challenge && !resetToken && code.length !== 6) ||
              Boolean(resetToken && (!password || !confirmation))
            }
            onPress={submit}
          />
          {challenge ? (
            <Button
              secondary
              label={t("Start again")}
              disabled={busy}
              onPress={() => {
                setChallenge("");
                setResetToken("");
                setCode("");
                setError("");
                setPassword("");
                setConfirmation("");
              }}
            />
          ) : null}
        </View>
      ) : null}
      <Button
        secondary
        label={t("Back to sign in")}
        disabled={busy}
        onPress={() => router.replace("/login")}
      />
    </AuthLayout>
  );
}
