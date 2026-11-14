import { useRef, useState } from "react";
import { Platform } from "react-native";
import { Button, Card, Label, Muted } from "./ui";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useT } from "../lib/i18n";
import { useSession, supportsBiometrics, setBiometricSignIn, errorText } from "../lib/session";

export function BiometricSettings() {
  const t = useT();
  const [available, setAvailable] = useState(supportsBiometrics);
  const enabled = useSession(s => s.biometrics);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const flight = useRef(false);
  useUnsavedChanges(null, busy);
  if (Platform.OS === "web") return null;
  return <Card>
    <Label>{t("Biometric sign-in")}</Label>
    <Muted>{t("Use Face ID or fingerprint to sign in again after signing out or when your session expires. Your biometric data stays on your device.")}</Muted>
    <Muted>{t("Anyone with biometrics enrolled on this device can sign in to this account. Device access lasts up to 90 days and can be revoked sooner.")}</Muted>
    {!available && !enabled ? <Muted>{t("Set up Face ID or fingerprint in your device settings first.")}</Muted> : null}
    {!available && !enabled ? <Button secondary label={t("Check availability")}
      disabled={busy} onPress={() => { const supported=supportsBiometrics(); setAvailable(supported); setMessage(t(supported?"Biometric sign-in is available on this device.":"Biometric sign-in is not available. Check Face ID or fingerprint settings on your device.")); }} /> : null}
    {message ? <Label accessibilityRole="alert">{message}</Label> : null}
    <Button secondary={enabled} label={t(enabled ? "Turn off biometric sign-in" : "Enable biometric sign-in")}
      loading={busy} disabled={!enabled && !available} onPress={async () => {
        if (flight.current) return;
        flight.current = true; setBusy(true); setMessage("");
        try {
          await setBiometricSignIn(!enabled);
          setMessage(t(enabled ? "Biometric sign-in is off." : "Biometric sign-in is on. You can use it next time you start the app."));
        } catch (e) { setMessage(errorText(e, t("Unable to save. Try again."))); }
        finally { flight.current = false; setBusy(false); }
      }} />
  </Card>;
}
