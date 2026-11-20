import {OtpInput} from "../components/OtpInput";
import { useNow } from "../hooks/useNow";
import { Check, MailCheck } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";
import { usePendingInvite } from "../lib/pendingInvite";
import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { Redirect, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Title, Label, Muted, Button, Card } from "../components/ui";
import { Field } from "../components/Field";
import { api, errorText, useSession, verifyRegistration } from "../lib/session";
import { useT } from "../lib/i18n";
export default function Register() {
  const t = useT(),
    { colors } = useTheme();
  const flight = useRef(false);
  const now = useNow(1000);
  const [resendAt, setResendAt] = useState(0);
  const cooldown = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const pendingInvite = usePendingInvite((s) => s.token);
  const user = useSession((s) => s.user);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const legal = useQuery({
    queryKey: ["legal-versions"],
    queryFn: async () =>
      (
        await api.get<{
          terms: { version: string };
          privacy: { version: string };
        }>("/legal")
      ).data,
  });
  if (user)
    return (
      <Redirect
        href={
          pendingInvite
            ? { pathname: "/invite/[token]", params: { token: pendingInvite } }
            : "/profile/setup"
        }
      />
    );
  async function submit() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (challenge) {
        await verifyRegistration(challenge, code);
        setCode("");
      } else {
        if (!legal.data || legal.isError || !agreed) return;
        const { data } = await api.post("/auth/register", {
          first_name: first.trim(),
          last_name: last.trim(),
          email: email.trim().toLowerCase(),
          password,
          accepted_terms_version: legal.data.terms.version,
          accepted_privacy_version: legal.data.privacy.version,
        });
        setChallenge(data.registration_token);
        setPassword("");
      }
    } catch (e) {
      setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  const Container = challenge ? Card : View;
  return (
    <AuthLayout variant={challenge ? "verification" : "register"}>
      <Container style={{ gap: 24 }}>
        {challenge ? (
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              backgroundColor: colors["brand-subtle"],
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MailCheck size={28} color={colors.brand} />
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          {
            <Label
              style={{
                fontSize: 12,
                fontWeight: "600",
                letterSpacing: 1.2,
                color: colors.brand,
                textTransform: "uppercase",
              }}
            >
              {t("Account setup")}
            </Label>
          }
          <Title>
            {t(challenge ? "Check your email" : "Create your account")}
          </Title>
          {!challenge ? (
            <Muted>
              {t("Use this account to sign in and manage your organizations.")}
            </Muted>
          ) : null}
        </View>
        <View style={{ gap: 20 }}>
          {challenge ? (
            <>
              <Muted>
                {t("Check {{email}} for registration instructions. If the email contains a six-digit code, enter it below. Already have an account? Sign in instead.", {email:email.trim().toLowerCase()})}
              </Muted>
              <OtpInput
                label={t("Verification code")}
                value={code}
                onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
                keyboardType="number-pad"
                maxLength={6}
                autoComplete="one-time-code"
                editable={!busy}
              />
            </>
          ) : (
            <>
              {(!first.trim()||!last.trim()||!email.trim()||!password||!agreed||!legal.data||legal.isError) ? <Muted>{t("Complete the required fields and accept the terms to create your account.")}</Muted> : null}
              <ResponsiveFields>
                <Field
                  label={t("First name")}
                  required
                  value={first}
                  onChangeText={setFirst}
                  autoComplete="given-name"
                  editable={!busy}
                />
                <Field
                  label={t("Last name")}
                  required
                  value={last}
                  onChangeText={setLast}
                  autoComplete="family-name"
                  editable={!busy}
                />
              </ResponsiveFields>
              <Field
                label={t("Email address")}
                  required
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!busy}
              />
              <PasswordField
                rules
                placeholder={t("Min. 8 characters")}
                label={t("Password")}
                  required
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!busy}
              />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={t(
                    "I accept the Terms of Use and Privacy Policy.",
                  )}
                  accessibilityState={{
                    checked: agreed,
                    disabled: busy || !legal.data || legal.isError,
                  }}
                  disabled={busy || !legal.data || legal.isError}
                  onPress={() => setAgreed(!agreed)}
                  style={{
                    minWidth: 24,
                    minHeight: 32,
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderWidth: 1,
                      borderColor: agreed
                        ? colors.brand
                        : colors["border-strong"],
                      borderRadius: 4,
                      backgroundColor: agreed ? colors.brand : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {agreed ? <Check size={14} color="#fff" /> : null}
                  </View>
                </Pressable>
                <Label
                  style={{ flex: 1, fontSize: 14, color: colors["text-muted"] }}
                >
                  {t("I agree to the")}{" "}
                  <Label
                    accessibilityRole="link"
                    style={{ color: colors.brand }}
                    onPress={() => router.push("/legal/terms")}
                  >
                    {t("Terms of Use")}
                  </Label>{" "}
                  {t("and")}{" "}
                  <Label
                    accessibilityRole="link"
                    style={{ color: colors.brand }}
                    onPress={() => router.push("/legal/privacy")}
                  >
                    {t("Privacy Policy")}
                  </Label>
                  .
                </Label>
              </View>
              {legal.isLoading ? <Muted>{t("Loading document")}</Muted> : null}
              {legal.isError ? (
                <View style={{ gap: 8 }}>
                  <Label accessibilityRole="alert" style={{ color: colors.danger }}>
                    {t("The document could not be loaded. Please try again.")}
                  </Label>
                  <Button
                    secondary
                    label={t("Try again")}
                    disabled={legal.isFetching}
                    onPress={() => {
                      void legal.refetch();
                    }}
                  />
                </View>
              ) : null}
            </>
          )}
          {error ? <Label accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Label> : null}
          {notice ? <Label accessibilityRole="alert">{notice}</Label> : null}
          <Button
            label={t(challenge ? "Verify email" : "Create account")}
            loading={busy}
            disabled={
              challenge
                ? code.length !== 6
                : !first.trim() ||
                  !last.trim() ||
                  !email.trim() ||
                  !password ||
                  !agreed ||
                  !legal.data ||
                  legal.isError
            }
            onPress={submit}
          />
          {challenge ? (
            <Button
              secondary
              disabled={busy || cooldown > 0}
              label={
                cooldown
                  ? t("Resend in {{seconds}}s", { seconds: cooldown })
                  : t("Resend code")
              }
              onPress={async () => {
                if (flight.current || cooldown > 0) return;
                flight.current = true;
                setBusy(true);
                setError("");
                setNotice("");
                try {
                  await api.post("/auth/resend-otp", {
                    registration_token: challenge,
                    email: email.trim().toLowerCase(),
                  });
                  setNotice(t("Check your inbox"));
                  setResendAt(Date.now() + 60000);
                } catch (e) {
                  setError(errorText(e, t("Unable to save. Try again.")));
                } finally {
                  flight.current = false;
                  setBusy(false);
                }
              }}
            />
          ) : null}
        </View>
        <Button
          secondary
          disabled={busy}
          label={t("Back to sign in")}
          onPress={() => router.replace("/login")}
        />
      </Container>
    </AuthLayout>
  );
}
