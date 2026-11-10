import { CardBrandIcon } from "./CardBrandIcon";
import { CustomerSection, CustomerAccountProfile, CustomerAccountAvatar } from "./CustomerPresentation";
import { QrCode, Trash2, ExternalLink, Mail, Star } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { usePreferences } from "../lib/preferences";
import { SheetPresence } from "./SheetPresence";
import { LocalValidationError } from "../lib/validationError";
import { useNow } from "../hooks/useNow";
import { useState } from "react";
import { Linking, Share, View, useWindowDimensions } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useQuery } from "@tanstack/react-query";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { Label, Muted, Button } from "./ui";
import { Sheet } from "./Sheet";
import { FormSheet } from "./FormSheet";
import { ErrorState } from "./PageElements";
import { LoadingState } from "./LoadingState";
import { StatusBadge } from "./StatusBadge";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import { ToggleField } from "./ToggleField";
import type {
  CustomerDetail,
  CustomerCard,
  CardSaveRequest,
} from "../types/customer.types";
export function CustomerTools({ customer: c, loadError, retry }: { customer: CustomerDetail; loadError?: string; retry?: () => void }) {
  const now = useNow(), { colors } = useTheme(), { width, fontScale = 1 } = useWindowDimensions();
  const locale = usePreferences(s => s.locale);
  const [panelWidth, setPanelWidth] = useState(0);
  const columnWidth = width / fontScale >= 1024 && panelWidth > 0 ? (panelWidth - 16) / 2 : "100%";
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [invite, setInvite] = useState(false),
    [message, setMessage] = useState("");
  const [inviteUncertain, setInviteUncertain] = useState(false);
  const [recoverInvite, setRecoverInvite] = useState(false);
  const inviteRecovery = t("We could not confirm whether the invitation was sent. Reopen the customer and check Recent Invites before trying again.");
  return (
    <View onLayout={event => setPanelWidth(event.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      {permits(org, ["VIEW_BILLING"]) ? <View style={{ width: "100%" }}><CustomerCards customerId={c.id} loadError={loadError} retry={retry} /></View> : null}
      {c.shares_account_contacts && c.user ? <View style={{ width: columnWidth }}><CustomerAccountProfile customer={c} /></View> : null}
      <View style={{ width: columnWidth }}><CustomerSection
        title={t("Portal Account")}
        description={t("Customer self-serve connection.")}
      >
        {c.is_linked ? (
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
            <CustomerAccountAvatar customer={c} />
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Label style={{ fontFamily: fonts.semibold }}>
                {c.user
                  ? [c.user.first_name, c.user.last_name].filter(Boolean).join(" ")
                  : t("Connected customer account")}
              </Label>
              <Muted style={{ fontSize: 12 }}>
                {t(c.shares_account_contacts
                  ? "They share account contact details with this business."
                  : "Connected, but account contact details are private.")}
              </Muted>
            </View>
          </View>
        ) : c.pending_invite ? (
          <View style={{ borderRadius: 12, backgroundColor: colors["warning-subtle"], paddingHorizontal: 12, paddingVertical: 8 }}>
            <Label style={{ fontSize: 12, color: colors.warning }}>{t("Invitation sent to {{email}} and expires {{date}}.", { email: c.pending_invite.email || t("customer"), date: new Date(c.pending_invite.expires_at).toLocaleDateString(locale) })}</Label>
          </View>
        ) : (
          <Muted>{t("No linked account yet.")}</Muted>
        )}
        {message ? <Label>{message}</Label> : null}
        {!c.is_linked && permits(org, ["UPDATE_CUSTOMER"]) ? (
          <Button
            variant="outline"
            label={t(
              c.pending_invite ? "Resend invitation" : "Invite customer",
            )}
            disabled={!!loadError}
            onPress={() => { if (loadError) return; setRecoverInvite(inviteUncertain); setInvite(true); }}
          />
        ) : null}
      </CustomerSection></View>
      <View style={{ width: columnWidth }}><CustomerSection
        title={t("Recent Invites")}
        description={t("Latest customer portal invitations.")}
      >
        {c.invites?.length ? (
          c.invites.map((invite) => (
            <View key={invite.id} style={{ gap: 4, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 8, justifyContent: "space-between" }}><Label selectable style={{ flexGrow: 1, flexShrink: 1, flexBasis: 180, minWidth: 0, fontSize: 12, fontFamily: fonts.medium }}>{invite.email || t("No email")}</Label>
              <StatusBadge
                status={
                  invite.accepted_at
                    ? "ACCEPTED"
                    : invite.declined_at
                      ? "DECLINED"
                      : new Date(invite.expires_at).getTime() <= now
                        ? "EXPIRED"
                        : "PENDING"
                }
              />
              </View><Muted style={{ fontSize: 12, color: colors["text-subtle"] }}>
                {t("Sent {{date}}", { date: new Date(invite.created_at).toLocaleDateString(locale) })}
              </Muted>
            </View>
          ))
        ) : (
          <Muted>{t("No invitations sent.")}</Muted>
        )}
      </CustomerSection></View>
      <SheetPresence>{invite ? recoverInvite ? (
        <Sheet title={t("Invite customer")} onClose={() => setInvite(false)}>
          <Label accessibilityRole="alert">{inviteRecovery}</Label>
          <Button variant="secondary" label={t("Cancel")} onPress={() => setInvite(false)} />
        </Sheet>
      ) : (
        <FormSheet
          title="Invite customer"
          disabled={!!loadError}
          summary={loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : undefined}
          recoveryMessage={inviteRecovery}
          submitLabel="Send invitation"
          cancelLabel="Cancel"
          description="Send an email invitation to connect this customer to their portal account."
          permissions={["UPDATE_CUSTOMER"]}
          fields={[
            {
              key: "email",
              type: "email",
              label: "Email address",
              initial: c.primary_email ?? "",
              required: true,
              maxLength: 254,
            },
            { key: "message", label: "Message", multiline: true, maxLength: 1000 },
          ]}
          onClose={() => setInvite(false)}
          write={async (v) => {
            if (loadError) throw new LocalValidationError(loadError);
            try {
              await api.post(`/orgs/${org.id}/customers/${c.id}/invite`, {
                email: String(v.email).trim(),
                message: String(v.message).trim() || undefined,
              });
            } catch (error) {
              const status = (error as { response?: { status?: number } }).response?.status;
              if (!status || status === 408 || status >= 500) setInviteUncertain(true);
              throw error;
            }
            setMessage(t("Invitation sent"));
          }}
        />
      ) : null}</SheetPresence>
    </View>
  );
}
function CustomerCards({ customerId, loadError, retry }: { customerId: string; loadError?: string; retry?: () => void }) {
  const now = useNow(), locale = usePreferences(s => s.locale), { colors } = useTheme();
  const { width, fontScale = 1 } = useWindowDimensions();
  const wideCards = width / fontScale >= 768;
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    base = `/orgs/${org.id}/customers/${customerId}`,
    [mode, setMode] = useState<
      | { kind: "default" | "remove" | "cancel"; id: string; label: string }
      | null
    >(null),
    [share, setShare] = useState<CardSaveRequest | null>(null),
    [shareError, setShareError] = useState("");
  const cards = useQuery({
    queryKey: ["org", org.id, "customer-cards", customerId],
    queryFn: async ({ signal }) =>
      (await api.get<{ cards: CustomerCard[] }>(`${base}/cards`, { signal }))
        .data.cards,
  });
  const requests = useQuery({
    queryKey: ["org", org.id, "customer-card-requests", customerId],
    queryFn: async ({ signal }) =>
      (await api.get<CardSaveRequest[]>(`${base}/card-requests`, { signal }))
        .data,
    refetchInterval: (q) =>
      q.state.data?.some((r) => r.status === "PROCESSING") ? 3000 : share ? 5000 : false,
  });
  const create = useWorkspaceAction(["MANAGE_BILLING"]);
  const [sendEmail, setSendEmail] = useState(false);
  const canEdit = permits(org, ["MANAGE_BILLING"]);
  const readError = loadError || (cards.error ? errorText(cards.error, t("Unable to load. Try again.")) : undefined) || (requests.error ? errorText(requests.error, t("Unable to load. Try again.")) : undefined);
  const retryReads = () => { retry?.(); void cards.refetch(); void requests.refetch(); };
  async function requestCard() {
    if (readError) return;
    const result = await create.run(async () => {
      // Refresh before creating so an already-open link is reused after another device acts.
      const current = await api.get<CardSaveRequest[]>(`${base}/card-requests`)
        .then(response => response.data)
        .catch(error => {
          // Only the read failed; no creation was sent, so retry is safe.
          throw new LocalValidationError(errorText(error, t("Unable to load. Try again.")));
        });
      const state = useOrganization.getState();
      if (useSession.getState().user?.id !== create.user.id || state.mode !== "management" ||
          state.organization?.id !== org.id || !permits(state.organization, ["MANAGE_BILLING"]))
        throw new LocalValidationError("Your account changed. Reload the page before continuing.");
      const active = current.find(r => r.status === "PROCESSING" || (r.status === "OPEN" && Date.parse(r.expires_at) > Date.now()));
      if (active) return active;
      return (await api.post<CardSaveRequest>(`${base}/card-requests`, { send_email: sendEmail })).data;
    });
    if (result) {
      setShare(result);
      setShareError(sendEmail && result.email_sent === false ? t("Email was not sent. Share the link with the customer.") : "");
    }
  }
  const activeRequest = requests.data?.find(r => r.status === "PROCESSING" || (r.status === "OPEN" && Date.parse(r.expires_at) > now));
  const currentShare = share ? requests.data?.find(r => r.id === share.id) ?? share : null;
  const canShare = currentShare?.status === "OPEN" && Date.parse(currentShare.expires_at) > now;
  return (
    <>
      <CustomerSection title={t("Saved Cards")} description={t("Only cards authorized for this business appear here. Customers manage their private Dation wallet in their customer portal.")}>
        {cards.isPending ? <LoadingState /> : null}
        {cards.error ? (
          <ErrorState
            message={errorText(cards.error, t("Unable to load. Try again."))}
            onRetry={() => void cards.refetch()}
          />
        ) : null}
        {cards.data?.map((c) => (
          <View key={c.id} style={{ borderWidth: 1, borderColor: colors.border, backgroundColor: colors["surface-soft"], borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, gap: 8, flexDirection: wideCards ? "row" : "column", alignItems: wideCards ? "center" : undefined }}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flex: wideCards ? 1 : undefined, minWidth: 0 }}>
              <CardBrandIcon brand={c.card_brand} />
              <View style={{ flex: 1, gap: 3 }}>
                <Label style={{ fontSize: 14, fontFamily: fonts.medium, textTransform: "capitalize" }}>{c.card_brand} •••• {c.card_last4}</Label>
                {c.consent_source === "DATION_WALLET" ? <Muted style={{ fontSize: 12 }}>{t("Authorized from Dation wallet for this business")}</Muted> : null}
                <Muted style={{ fontSize: 12 }}>{c.authorized_booking_ids?.length ? t("Authorized only for a specific booking") : t("Saved {{date}}", { date: new Date(c.saved_at).toLocaleDateString(locale) })}</Muted>
              </View>
              {c.authorized_booking_ids?.length || c.is_default ? <View style={{ flexDirection: "row", flexShrink: 1, alignItems: "center", gap: 4, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: c.authorized_booking_ids?.length ? colors["warning-subtle"] : colors["brand-subtle"] }}>
                {!c.authorized_booking_ids?.length ? <Star size={12} color={colors.brand} /> : null}
                <Label style={{ flexShrink: 1, fontSize: 10, fontFamily: fonts.semibold, textTransform: "uppercase", color: c.authorized_booking_ids?.length ? colors.warning : colors.brand }}>{t(c.authorized_booking_ids?.length ? "Booking only" : "Default")}</Label>
              </View> : null}
            </View>
            {canEdit ? <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
              {!c.is_default && !c.authorized_booking_ids?.length ? <Button size="sm" variant="ghost" label={t("Make default")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "default", id: c.id, label: `${c.card_brand} •••• ${c.card_last4}` })} /> : null}
              <Button size="sm" variant="ghost" label={t("Remove card")} disabled={!!readError} leading={<Trash2 size={14} color={colors.danger} />} onPress={() => !readError && setMode({ kind: "remove", id: c.id, label: `${c.card_brand} •••• ${c.card_last4}` })} />
            </View> : null}
          </View>
        ))}
        {cards.data && !cards.data.length ? (
          <Muted>{t("No cards saved yet. A card is saved when a customer opts in at checkout.")}</Muted>
        ) : null}
        {canEdit && !activeRequest ? (
          <View style={{ gap: 8, borderTopWidth: 1, borderColor: colors.border, paddingTop: 16 }}>
            <Button variant="secondary" leading={<QrCode size={16} color={colors.text} />}
              disabled={!!readError || requests.isPending || create.uncertain}
              loading={create.busy} label={t("Request card save")} onPress={() => requestCard()} />
            <ToggleField label={t("Also email the link to the customer")} value={sendEmail}
              disabled={!!readError || create.busy || create.uncertain} onChange={setSendEmail}
              leading={<Mail size={14} color={colors["text-muted"]} />} />
          </View>
        ) : null}
        {!activeRequest ? <ActionFeedback action={create} recoveryMessage={t("We could not confirm whether the card-save link was created. Refresh to check existing links. If none appears, leave this page and reopen the customer before trying again.")} /> : null}
      {requests.isPending || requests.error || !!requests.data?.length ? <View style={{ gap: 12, borderTopWidth: 1, borderColor: colors.border, paddingTop: 16 }}>
        {requests.data?.length ? <Muted style={{ fontSize: 10, fontFamily: fonts.semibold, textTransform: "uppercase" }}>{t("Card-save links")}</Muted> : null}
        {requests.isPending ? <LoadingState /> : null}
        {requests.error ? (
          <ErrorState
            message={errorText(requests.error, t("Unable to load. Try again."))}
            onRetry={() => void requests.refetch()}
          />
        ) : null}
        {requests.data?.map((r) => (
          <View key={r.id} style={{ gap: 8, padding: 12, borderRadius: 8, backgroundColor: colors["surface-soft"] }}>
            <StatusBadge status={r.status === "OPEN" ? (Date.parse(r.expires_at) <= now ? "EXPIRED" : "ACTIVE") : r.status} />
            <Muted>
              {t("Expires")}: {new Date(r.expires_at).toLocaleString(locale)}
            </Muted>
            {r.status === "OPEN" && Date.parse(r.expires_at) > now ? (
              <>
                <Button
                  variant="outline"
                  label={t("Share link or QR code")}
                  onPress={() => {
                    setShare(r);
                    setShareError("");
                  }}
                />
                {canEdit ? (
                  <Button
                    variant="outline"
                    label={t("Cancel link")}
                    disabled={!!readError}
                    onPress={() =>
                      !readError && setMode({
                        kind: "cancel",
                        id: r.id,
                        label: t("Cancel this card-save link?"),
                      })
                    }
                  />
                ) : null}
              </>
            ) : null}
          </View>
        ))}
      </View> : null}
      </CustomerSection>
      <SheetPresence>{mode ? (
        <FormSheet
          disabled={!!readError}
          title={
            mode.kind === "default"
                ? "Set as default"
                : mode.kind === "remove"
                  ? "Remove saved card?"
                  : "Cancel link"
          }
          description={
            mode.kind === "remove"
              ? t("{{card}} will no longer be available for staff charges.", { card: mode.label })
              : mode.label
          }
          summary={<>{readError ? <ErrorState message={readError} onRetry={retryReads} /> : null}{mode.kind === "remove" ? <View style={{ gap: 8 }}>
            {cards.data?.find(card => card.id === mode.id)?.is_default ? <View style={{ padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors["surface-muted"] }}>
              <Muted>{t("The next most recently saved card, if available, becomes the default.")}</Muted>
            </View> : null}
            <Muted>{t("Removing this card can invalidate booking guarantees. Payments already made are unchanged.")}</Muted>
          </View> : null}</>}
          cancelLabel="Cancel"
          submitLabel={mode.kind === "remove" ? "Remove card" : mode.kind === "default" ? "Make default" : "Cancel link"}
          submitVariant={mode.kind === "default" ? "primary" : "danger"}
          permissions={["MANAGE_BILLING"]}
          fields={[]}
          onClose={() => setMode(null)}
          write={async () => {
            if (readError) throw new LocalValidationError(readError);
            if (mode.kind === "remove")
              await api.delete(`${base}/cards/${mode.id}`);
            else
              await api.post(
                mode.kind === "default"
                  ? `${base}/cards/${mode.id}/set-default`
                  : `${base}/card-requests/${mode.id}/cancel`,
              );
          }}
        />
      ) : null}</SheetPresence>
      <SheetPresence>{share && !mode ? (
        <Sheet title={t("Scan to save a card")} onClose={() => setShare(null)}>
          <Muted>
            {t(
              "Anyone with this link can open this customer's card-save request. Share it only with the intended customer.",
            )}
          </Muted>
          {requests.error ? (
            <ErrorState
              message={errorText(requests.error, t("Unable to load. Try again."))}
              onRetry={() => void requests.refetch()}
            />
          ) : canShare && isSafeLink(currentShare!.card_save_url) ? (
            <>
              <View
                style={{
                  padding: 20,
                  backgroundColor: "white",
                  alignSelf: "center",
                  borderRadius: 12,
                }}
              >
                <QRCode value={currentShare!.card_save_url} size={216} />
              </View>
              <Muted>{t("Expires")}: {new Date(currentShare!.expires_at).toLocaleString(locale)}</Muted>
              <Label selectable>{currentShare!.card_save_url}</Label>
              <Button
                label={t("Share link")}
                onPress={() => {
                  if (!currentShare || currentShare.status !== "OPEN" || Date.parse(currentShare.expires_at) <= Date.now()) return;
                  void Share.share({ message: currentShare.card_save_url }).catch(
                    (e) =>
                      setShareError(
                        errorText(e, t("Unable to share. Try again.")),
                      ),
                  );
                }}
              />
              <Button variant="secondary" label={t("Open")} leading={<ExternalLink size={16} color={colors.text} />}
                onPress={() => {
                  if (!currentShare || currentShare.status !== "OPEN" || Date.parse(currentShare.expires_at) <= Date.now() || !isSafeLink(currentShare.card_save_url)) return;
                  void Linking.openURL(currentShare.card_save_url).catch(e => setShareError(errorText(e, t("Unable to open link."))));
                }} />
              {canEdit ? <Button variant="ghost" label={t("Cancel this request")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "cancel", id: currentShare!.id, label: t("Cancel this card-save link?") })} /> : null}
            </>
          ) : (
            <Muted>{t(canShare ? "Invalid link. Refresh and try again." : "This card-save link is no longer active.")}</Muted>
          )}
          {shareError ? (
            <Label accessibilityRole="alert">{shareError}</Label>
          ) : null}
        </Sheet>
      ) : null}</SheetPresence>
    </>
  );
}
function isSafeLink(value: string) {
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      (url.protocol === "https:" || (__DEV__ && url.protocol === "http:"))
    );
  } catch {
    return false;
  }
}
