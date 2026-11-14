import {OtpInput} from "./OtpInput";
import { clearDeviceTrust } from "../lib/trustedDeviceVault";
import { TrustedDevices } from "./TrustedDevices";
import { SheetPresence } from "./SheetPresence";
import { useRef, useState } from "react";
import { View, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { X, Pencil, Eye, EyeOff, Check, Phone, Plus, Star } from "lucide-react-native";
import { router } from "expo-router";
import { Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { Sheet } from "./Sheet";
import { BiometricSettings } from "./BiometricSettings";
import { PushNotificationSettings } from "./PushNotifications";
import { api, errorText, useSession, discardRestoredSession } from "../lib/session";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useT } from "../lib/i18n";
import { useTheme, fonts } from "../design/theme";
import { accountWriteUncertain, emailChallenge, formatPhoneDigits, normalizeUSPhoneInput, phoneRequest, passwordRequirements, type EmailChallenge } from "../lib/accountSettings";
import type { PhoneEntry } from "../types/auth.types";
export function AccountSectionTitle({ children }: {
    children: string;
}) {
    const { colors } = useTheme();
    return <Label style={{ fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 1.2, color: colors["text-subtle"], textTransform: "uppercase" }}>{children}</Label>;
}
function Feedback({ message }: {
    message: string;
}) {
    return message ? <Label accessibilityRole="alert">{message}</Label> : null;
}
async function returnToLogin(actor: string, notice: "email" | "password" | "sessions") {
    if (useSession.getState().user?.id !== actor)
        return;
    // The backend already revoked trust. Optional local cleanup must not retain
    // an obsolete session if secure storage is temporarily unavailable.
    await clearDeviceTrust(actor).catch(() => undefined);
    if (useSession.getState().user?.id !== actor) return;
    await discardRestoredSession();
    if (!useSession.getState().user)
        router.replace({ pathname: "/login", params: { notice } });
}
export function EmailChange({ userId, email, disabled = false, stacked = false }: {
    userId: string;
    email: string | null;
    disabled?: boolean;
    stacked?: boolean;
}) {
    const t = useT(), { colors } = useTheme();
    const [open, setOpen] = useState(false), [newEmail, setNewEmail] = useState(""), [code, setCode] = useState("");
    const [pending, setPending] = useState<EmailChallenge | null>(null), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
    const [completed, setCompleted] = useState(false), [uncertain, setUncertain] = useState(false);
    const flight = useRef(false);
    const current = () => useSession.getState().user?.id === userId;
    useUnsavedChanges(open && (newEmail || pending) ? "email-change" : null, busy);
    async function submit() {
        if (flight.current || !current() || disabled || uncertain)
            return;
        if (!completed && (pending ? !/^\d{6}$/.test(code) : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())))
            return;
        flight.current = true;
        setBusy(true);
        setMessage("");
        try {
            if (completed) {
                await returnToLogin(userId, "email");
                return;
            }
            if (!pending) {
                const { data } = await api.post("/auth/me/email", { new_email: newEmail.trim().toLowerCase() });
                if (current())
                    setPending(emailChallenge(data, "old"));
            }
            else if (pending.stage === "old") {
                const { data } = await api.post("/auth/me/email/verify-old", { challenge: pending.challenge, code });
                if (current())
                    setPending(emailChallenge(data, "new"));
            }
            else {
                await api.post("/auth/me/email/verify", { challenge: pending.challenge, code });
                if (!current())
                    return;
                setCompleted(true);
                setPending(null);
                setCode("");
                setNewEmail("");
                await returnToLogin(userId, "email");
                return;
            }
            if (current())
                setCode("");
        }
        catch (e) {
            if (current()) {
                setMessage(errorText(e, t("Unable to save. Try again.")));
                if (pending?.stage === "new" && accountWriteUncertain(e))
                    setUncertain(true);
            }
        }
        finally {
            flight.current = false;
            setBusy(false);
        }
    }
    return <>
    <View style={{flexDirection:stacked?"column":"row",gap:8,alignItems:stacked?"stretch":"flex-end"}}>
    <View style={{...(!stacked?{flex:1}:{}),minWidth:0}}><Field label={t("Email")} value={email ?? ""} editable={false}/></View>
    <Button style={stacked?{alignSelf:"flex-start"}:undefined} variant="ghost" label={t("Change")} accessibilityLabel={t("Change email address")} leading={<Pencil size={16} color={colors["text-muted"]}/>} disabled={disabled} onPress={() => { setOpen(true); setNewEmail(""); setPending(null); setCode(""); setMessage(""); setCompleted(false); setUncertain(false); }}/>
    </View>
    <SheetPresence>{open ? <Sheet busy={busy} title={t(!pending ? "Change email address" : pending.stage === "old" ? "Confirm your current email" : "Verify your new email")} onClose={() => setOpen(false)}>
      {completed ? <Muted>{t("Email updated. Sign in again with your new email address.")}</Muted> : <>
        <Muted>{t(pending ? "Enter the six-digit code sent to the email below. Your current email stays active until both steps are complete." : "First confirm the request with a code sent to your current email. Then verify the new address with a second code.")}</Muted>
        {pending ? <><Label>{pending.email}</Label><OtpInput label={t("Verification code")} value={code} onChangeText={v => setCode(v.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} editable={!busy && !uncertain}/></> : <Field label={t("New email address")} value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={255} editable={!busy}/>}
      </>}
      <Feedback message={message}/>
      {uncertain ? <><Muted>{t("The update could not be confirmed. Sign in again to check your account before trying another change.")}</Muted><Button label={t("Back to sign in")} disabled={busy} onPress={() => void returnToLogin(userId, "email").catch(e => setMessage(errorText(e, t("Unable to save. Try again."))))}/></> : <Button label={t(completed ? "Back to sign in" : !pending ? "Send code to current email" : pending.stage === "old" ? "Confirm current email" : "Verify & update")} loading={busy} disabled={!completed && (pending ? code.length !== 6 : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim()))} onPress={() => void submit()}/>}
      {pending && !uncertain ? <Button variant="ghost" label={t("Start again or request another code")} disabled={busy} onPress={() => { setPending(null); setCode(""); setMessage(""); }}/> : null}
      <Button variant="outline" label={t("Cancel")} disabled={busy} onPress={() => setOpen(false)}/>
    </Sheet> : null}</SheetPresence>
  </>;
}
export function AccountPhones({ userId }: {
    userId: string;
}) {
    const t = useT(), { colors } = useTheme();
    const [adding, setAdding] = useState(false), [digits, setDigits] = useState(""), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
    const [remove, setRemove] = useState<PhoneEntry | null>(null), [refreshOnly, setRefreshOnly] = useState(false);
    const flight = useRef(false);
    const current = () => useSession.getState().user?.id === userId;
    const phones = useQuery({ queryKey: ["account-phones", userId], queryFn: async () => (await api.get<PhoneEntry[]>("/auth/me/phones")).data });
    useUnsavedChanges(adding && digits ? digits : null, busy);
    async function run(action: () => Promise<unknown>) {
        if (flight.current || !current() || refreshOnly)
            return;
        flight.current = true;
        setBusy(true);
        setMessage("");
        try {
            await action();
            if (!current())
                return;
            setAdding(false);
            setDigits("");
            setRemove(null);
            setRefreshOnly(true);
            const result = await phones.refetch();
            if (result.error)
                throw result.error;
            if (current()) {
                setRefreshOnly(false);
                setMessage(t("Changes saved."));
            }
        }
        catch (e) {
            if (current()) {
                setMessage(errorText(e, t("Unable to save. Try again.")));
                setRefreshOnly(true);
                setRemove(null);
            }
        }
        finally {
            flight.current = false;
            setBusy(false);
        }
    }
    const locked = busy || refreshOnly || phones.isPending || Boolean(phones.error);
    return <View style={{ gap: 20 }}><Card>
    <View style={{flexDirection:"row",gap:8,alignItems:"flex-start"}}><View style={{flex:1,gap:4}}><AccountSectionTitle>{t("Phone numbers")}</AccountSectionTitle>
    <Muted style={{fontSize:12,lineHeight:18}}>{t("Used as contact info. Mark one as primary for visibility.")}</Muted></View>
    {!adding ? <Button variant="ghost" size="sm" textColor={colors.brand} label={t("Add number")} leading={<Plus size={16} color={colors.brand}/>} disabled={locked} onPress={()=>{setAdding(true);setMessage("");}}/> : null}</View>
    {phones.isPending ? <Muted>{t("Loading…")}</Muted> : phones.error ? <Feedback message={errorText(phones.error, t("Unable to load. Try again."))}/> : <>
      {!phones.data?.length ? <Muted>{t("No phone numbers added yet.")}</Muted> : null}
      {phones.data?.map(phone => <View key={phone.id} style={{ flexDirection:"row", flexWrap:"wrap", alignItems:"center",gap:8,minHeight:52 }}>
        <Phone size={16} color={colors["text-muted"]}/><Label style={{ flex: 1,fontSize:14,minWidth:130 }}>{phone.phone}</Label>
        {phone.is_primary ? <Label style={{color:colors.brand,backgroundColor:colors["brand-subtle"],fontSize:10,borderRadius:99,paddingHorizontal:8,paddingVertical:2}}>{t("Primary")}</Label> : <Button variant="ghost" size="sm" leading={<Star size={14} color={colors.brand}/>} label={t("Set primary")} disabled={locked} onPress={() => void run(() => api.patch(`/auth/me/phones/${encodeURIComponent(phone.id)}/primary`))}/>}
        <Button variant="ghost" size="sm" label="" accessibilityLabel={t("Remove")} leading={<X size={16} color={colors["text-muted"]}/>} disabled={locked} onPress={()=>setRemove(phone)}/>
      </View>)}
    </>}
    <Feedback message={message}/>
    {refreshOnly || phones.error ? <><Muted>{t("Refresh to verify the phone numbers before making another change.")}</Muted><Button label={t("Refresh")} loading={busy} onPress={async () => {
                if (flight.current || !current())
                    return;
                flight.current = true;
                setBusy(true);
                try {
                    const result = await phones.refetch();
                    if (result.error)
                        throw result.error;
                    if (current()) {
                        setRefreshOnly(false);
                        setMessage("");
                    }
                }
                catch (e) {
                    if (current())
                        setMessage(errorText(e, t("Unable to load. Try again.")));
                }
                finally {
                    flight.current = false;
                    setBusy(false);
                }
            }}/></> : null}
    {adding ? <>
      <Field autoFocus helperText={t("Enter all 10 digits to add this number.")} label={t("US phone number (+1)")} placeholder="555-000-1234" value={formatPhoneDigits(digits)} onChangeText={v => setDigits(normalizeUSPhoneInput(v))} keyboardType="phone-pad" editable={!locked}/>
      <View style={{ flexDirection: "row", gap: 8 }}><Button label={t("Add")} disabled={locked || !/^\d{10}$/.test(digits)} loading={busy} onPress={() => void run(() => api.post("/auth/me/phones", phoneRequest(digits)))}/><Button variant="outline" label={t("Cancel")} disabled={busy} onPress={() => { setAdding(false); setDigits(""); }}/></View>
    </> : null}
  </Card>
  <SheetPresence>{remove ? <Sheet title={t("Remove phone number?")} busy={busy} onClose={() => setRemove(null)}><Label>{remove.phone}</Label><Muted>{t("If this is your primary number, the next available number becomes primary.")}</Muted><Button variant="danger" label={t("Remove")} loading={busy} onPress={() => void run(() => api.delete(`/auth/me/phones/${encodeURIComponent(remove.id)}`))}/><Button variant="outline" label={t("Cancel")} disabled={busy} onPress={() => setRemove(null)}/></Sheet> : null}</SheetPresence>
  </View>;
}
function PasswordField({ label, value, onChange, disabled }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    disabled: boolean;
}) {
    const [shown, setShown] = useState(false), { colors } = useTheme(), t = useT();
    return <View><Field label={label} value={value} onChangeText={onChange} editable={!disabled} secureTextEntry={!shown} autoCapitalize="none" autoCorrect={false} style={{ paddingRight: 48 }}/>
    <Pressable accessibilityRole="button" accessibilityLabel={t(shown ? "Hide password" : "Show password")} disabled={disabled} onPress={() => setShown(!shown)} style={{ position: "absolute", right: 0, bottom: 0, width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>{shown ? <EyeOff size={18} color={colors["text-muted"]}/> : <Eye size={18} color={colors["text-muted"]}/>}</Pressable>
  </View>;
}
export function AccountSecurity({ userId }: {
    userId: string;
}) {
    const t = useT(), { colors } = useTheme();
    const [currentPassword, setCurrentPassword] = useState(""), [next, setNext] = useState(""), [confirm, setConfirm] = useState("");
    const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [confirmLogout, setConfirmLogout] = useState(false);
    const [completed, setCompleted] = useState<"password" | "sessions" | null>(null), [uncertain, setUncertain] = useState(false);
    const flight = useRef(false), current = () => useSession.getState().user?.id === userId;
    const rules = passwordRequirements(next);
    useUnsavedChanges(currentPassword || next || confirm ? "account-password" : null, busy);
    async function run(kind: "password" | "sessions") {
        if (flight.current || !current() || completed || uncertain)
            return;
        if (kind === "password" && (!currentPassword || !rules.every(r => r.ok) || next !== confirm)) {
            setMessage(t("Check the password requirements and make sure the passwords match."));
            return;
        }
        flight.current = true;
        setBusy(true);
        setMessage("");
        try {
            await api.post(kind === "password" ? "/auth/change-password" : "/auth/logout-all", kind === "password" ? { current_password: currentPassword, new_password: next } : {});
            if (!current())
                return;
            setCompleted(kind);
            setCurrentPassword("");
            setNext("");
            setConfirm("");
            setConfirmLogout(false);
            await returnToLogin(userId, kind);
        }
        catch (e) {
            if (current()) {
                setMessage(errorText(e, t("Unable to save. Try again.")));
                if (accountWriteUncertain(e)) {
                    setUncertain(true);
                    setConfirmLogout(false);
                }
            }
        }
        finally {
            flight.current = false;
            setBusy(false);
        }
    }
    const locked = busy || Boolean(completed) || uncertain;
    return <View style={{ gap: 20 }}>
    <Card><AccountSectionTitle>{t("Change password")}</AccountSectionTitle>
      <PasswordField label={t("Current password")} value={currentPassword} onChange={setCurrentPassword} disabled={locked}/>
      <PasswordField label={t("New password")} value={next} onChange={setNext} disabled={locked}/>
      {next ? <View style={{ gap: 4 }}>{rules.map(rule => <View key={rule.label} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Check size={14} color={rule.ok ? colors.brand : colors["text-subtle"]}/><Muted>{t(rule.label)}</Muted></View>)}</View> : null}
      <PasswordField label={t("Confirm new password")} value={confirm} onChange={setConfirm} disabled={locked}/>
      {confirm && confirm !== next ? <Muted>{t("Passwords don't match.")}</Muted> : null}
      <Muted>{t("Changing your password signs out all sessions and turns off biometric sign-in. Sign in again with your new password.")}</Muted>
    </Card>
    <Feedback message={message}/>
    {completed || uncertain ? <><Muted>{t(completed ? "The account change is complete. Sign in again to continue." : "The update could not be confirmed. Sign in again to check your account before trying another change.")}</Muted><Button label={t("Back to sign in")} disabled={busy} onPress={() => void returnToLogin(userId, completed ?? "sessions").catch(e => setMessage(errorText(e, t("Unable to save. Try again."))))}/></> : <Button style={{alignSelf:"flex-start"}} label={t("Update password")} loading={busy} disabled={!currentPassword || !rules.every(r => r.ok) || next !== confirm} onPress={() => void run("password")}/>}
    <Card><AccountSectionTitle>{t("Active sessions")}</AccountSectionTitle><Label>{t("Sign out of all devices")}</Label><Muted>{t("This ends every session, including this one, and revokes saved biometric sign-in on all devices.")}</Muted><Button variant="danger" label={t("Sign out everywhere")} disabled={locked} onPress={() => setConfirmLogout(true)}/></Card>
    {!locked ? <><TrustedDevices key={userId} userId={userId}/><BiometricSettings /><PushNotificationSettings /></> : null}
    <SheetPresence>{confirmLogout ? <Sheet title={t("Sign out everywhere?")} busy={busy} onClose={() => setConfirmLogout(false)}><Muted>{t("This ends every session, including this one, and revokes saved biometric sign-in on all devices.")}</Muted><Feedback message={message}/><Button variant="danger" label={t("Sign out")} loading={busy} onPress={() => void run("sessions")}/><Button variant="outline" label={t("Cancel")} disabled={busy} onPress={() => setConfirmLogout(false)}/></Sheet> : null}</SheetPresence>
  </View>;
}
