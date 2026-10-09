import { snoozeBiometricOffer, clearBiometricOfferSnooze } from "../lib/biometricOfferPreference";
import { useRef, useState } from "react";
import { View, Pressable } from "react-native";
import { Fingerprint, Check } from "lucide-react-native";
import { Button, Label, Muted, Title } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { errorText, setBiometricSignIn, useSession } from "../lib/session";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";

export function BiometricSignInOffer({
  userId,
  onContinue,
}: {
  userId: string;
  onContinue: () => void;
}) {
  const t = useT();
  const { colors } = useTheme();
  const [rememberChoice, setRememberChoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const flight = useRef(false);
  useUnsavedChanges(null, busy);
  const current = () => useSession.getState().user?.id === userId;

  async function enable() {
    if (flight.current || !current()) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await setBiometricSignIn(true);
      if (current()) {
        // Enrollment succeeded; a preference cleanup failure must not undo it.
        await clearBiometricOfferSnooze(userId).catch(() => {});
        if (current()) onContinue();
      }
    } catch (e) {
      if (current())
        setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }

  async function skip() {
    if (flight.current || !current()) return;
    if (!rememberChoice) { onContinue(); return; }
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await snoozeBiometricOffer(userId);
      if (current()) onContinue();
    } catch {
      if (current()) setError(t("Unable to remember your choice. Try again or uncheck the option to continue."));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: 24 }}>
      <View style={{
        width: 64, height: 64, borderRadius: 20,
        backgroundColor: colors["brand-subtle"],
        alignItems: "center", justifyContent: "center",
      }}>
        <Fingerprint size={32} color={colors.brand} />
      </View>
      <View style={{ gap: 8 }}>
        <Title>{t("Enable Face ID or fingerprint sign-in?")}</Title>
        <Muted>{t("Use Face ID or fingerprint to sign in after signing out or when your session expires.")}</Muted>
      </View>
      <Muted>{t("Anyone with biometrics enrolled on this device can sign in to this account. Device access lasts up to 90 days and can be revoked sooner.")}</Muted>
      {error ? <Label accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Label> : null}
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: rememberChoice, disabled: busy }}
        disabled={busy} onPress={() => setRememberChoice(!rememberChoice)}
        style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ width: 18, height: 18, borderRadius: 3, borderWidth: 1,
          borderColor: rememberChoice ? colors.brand : colors["border-strong"],
          backgroundColor: rememberChoice ? colors.brand : colors.surface,
          alignItems: "center", justifyContent: "center" }}>
          {rememberChoice ? <Check size={14} color="white" /> : null}
        </View>
        <Label style={{ flexShrink: 1 }}>{t("Don't ask again for 30 days")}</Label>
      </Pressable>
      <View style={{ gap: 12 }}>
        <Button label={t("Enable biometrics")} loading={busy} onPress={enable} />
        <Button secondary label={t("Not now")} disabled={busy} onPress={skip} />
      </View>
      <Muted>{t("You can change this later in Account settings.")}</Muted>
    </View>
  );
}
