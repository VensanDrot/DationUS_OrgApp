import {OtpInput} from "../components/OtpInput";
import { appLinkReturn } from "../lib/appLink";
import { useAutomaticBiometricSignIn } from "../hooks/useAutomaticBiometricSignIn";
import { isBiometricOfferSnoozed } from "../lib/biometricOfferPreference";
import { BiometricSignInOffer } from "../components/BiometricSignInOffer";
import { usePendingInvite } from "../lib/pendingInvite";
import { useEffect, useRef, useState } from "react";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { isAxiosError } from "axios";
import { View, Pressable, ActivityIndicator } from "react-native";
import { Eye, EyeOff, Check, ArrowRight, Fingerprint } from "lucide-react-native";
import { AuthLayout } from "../components/AuthLayout";
import { Muted, Button, Label, Title } from "../components/ui";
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
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [codeHelp,setCodeHelp]=useState(false);
  const [trustDevice,setTrustDevice]=useState(false);
  const [trustAvailable,setTrustAvailable]=useState(false);
  const [trustNotice,setTrustNotice]=useState(false);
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
      if (!mounted.current) return;
      setPassword("");
      setCode("");
      setChallenge(""); setTrustDevice(false);
    } catch (e) {
      if (!mounted.current) return;
      setError(errorText(e, t("Unable to sign in. Try again.")));
    } finally {
      flight.current = false;
      if (mounted.current) { setBusy(false); setBiometricBusy(false); }
    }
  }
  useAutomaticBiometricSignIn(unlock, busy || Boolean(email || password || challenge));
  // Signed in, but optional trust could not be saved: explain in-screen before continuing.
  if (user && trustNotice)
    return (
      <AuthLayout>
        <Title>{t("Trusted devices")}</Title>
        <Muted>{t("You’re signed in, but this device could not be remembered. You may need an email code next time.")}</Muted>
        <Button label={t("Continue")} onPress={() => setTrustNotice(false)} />
      </AuthLayout>
    );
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
      const result = await signIn({
        email: email.trim().toLowerCase(),
        password,
        remember_me: remember,
        trust_device: trustAvailable && trustDevice,
        ...(challenge ? { login_challenge: challenge, login_code: code } : {}),
      });
      if (!mounted.current) return;
      if (trustAvailable && trustDevice && !result.trustSaved) setTrustNotice(true);
      setPassword("");
      setCode("");
      setChallenge(""); setTrustDevice(false);
      const signedIn = useSession.getState();
      if (signedIn.user && !signedIn.biometrics && supportsBiometrics()) {
        const snoozed = await isBiometricOfferSnoozed(signedIn.user.id);
        const current = useSession.getState();
        if (mounted.current && !snoozed && current.user?.id === signedIn.user.id && !current.biometrics)
          setOfferForUser(signedIn.user.id);
      }
    } catch (e) {
      if (!mounted.current) return;
      if (
        isAxiosError(e) &&
        e.response?.status === 428 &&
        e.response.data.code === "LOGIN_VERIFICATION_REQUIRED"
      ) {
        if (
          typeof e.response.data.challenge === "string" &&
          /^[A-Za-z0-9_-]{43}$/.test(e.response.data.challenge)
        ) {
          setTrustAvailable(e.response.data.trust_device_available === true);
          setChallenge(e.response.data.challenge);
          setCode("");
          return;
        }
      }
      setError(errorText(e, t("Unable to sign in. Try again.")));
    } finally {
      flight.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <AuthLayout>
      <View style={{ gap: 4 }}>
        <Label
          accessibilityRole="header"
          style={{ fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 }}
        >
          {t(challenge ? "Enter your code" : "Welcome back")}
        </Label>
        <Label
          style={{ fontSize: 14, lineHeight: 20, color: colors["text-muted"] }}
        >
          {challenge ? email : t("Sign in to your personal account to manage your businesses")}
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
        {!challenge ? <>
        <Field
          label={t("Email address")}
          placeholder="you@company.com"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setTrustDevice(false);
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
              placeholder={t("Enter your password")}
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setTrustDevice(false);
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
        </> : null}
        {challenge ? <View style={{gap:20}}>
          <OtpInput label={t("Verification code")} value={code} onChangeText={setCode} editable={!busy}/>
          <Button label={t("Verify & continue")} loading={busy} disabled={busy||code.length!==6} onPress={submit}/>
          {trustAvailable && <View style={{padding:12,borderRadius:12,backgroundColor:colors["surface-hover"]}}>
          {trustAvailable ? <Pressable accessibilityRole="checkbox" accessibilityState={{checked:trustDevice,disabled:busy}} onPress={()=>setTrustDevice(v=>!v)} disabled={busy} style={{flexDirection:"row",alignItems:"center",gap:10,paddingVertical:10}}><View accessible={false} style={{width:20,height:20,borderRadius:4,borderWidth:1,borderColor:trustDevice?colors.brand:colors["border-strong"],backgroundColor:trustDevice?colors.brand:colors.surface,alignItems:"center",justifyContent:"center"}}>{trustDevice?<Check size={14} color={colors.surface}/>:null}</View><Label style={{flex:1}}>{t("Trust this device for 30 days")}</Label></Pressable> : null}
          <Muted>{t("Don’t use this on a shared device.")}</Muted></View>}
            <Button
              secondary
              disabled={busy}
              label={t("Use another email")}
              onPress={() => {
                setChallenge(""); setTrustDevice(false); setCodeHelp(false);
                setCode("");
                setError("");
              }}
            />
          <Pressable accessibilityRole="button" accessibilityState={{expanded:codeHelp}} onPress={()=>setCodeHelp(v=>!v)} style={{paddingVertical:8}}><Label style={{textAlign:"center",color:colors.brand}}>{t("Didn’t get a code?")}</Label></Pressable>
          {codeHelp ? <View style={{gap:12}}><Muted>{t("For your security, check your email for a sign-in code if your credentials are correct. You can also reset your password.")}</Muted><Muted>{t("Use the latest code already in your inbox. Restarting does not reset its expiry. If no code arrives, sending may be limited for up to 24 hours; you can reset your password instead.")}</Muted><Button secondary label={t("Forgot password?")} onPress={()=>router.push("/forgot-password")}/></View> : null}
        </View> : null}
        {!challenge && <View style={{ flexDirection: "row", alignItems: "stretch", gap: 12 }}>

          <Button
            label={t(challenge ? "Verify & continue" : "Sign in")}
            trailing={<ArrowRight size={16} color="white" />}
            loading={busy && !biometricBusy}
            disabled={busy || !email.trim() || !password || Boolean(challenge && code.length !== 6)}
            style={{ flex: 1 }}
            onPress={submit}
          />
          {biometrics && !challenge ? (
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
        </View>}
      </View>
      {!challenge && <Label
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
      </Label>}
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
