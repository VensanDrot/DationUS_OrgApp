import { CustomerSection, CustomerAccountProfile } from "./CustomerPresentation";
import { CreditCard, QrCode, Trash2, ExternalLink, Mail } from "lucide-react-native";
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
export function CustomerTools({ customer: c }: { customer: CustomerDetail }) {
  const now = useNow(), { colors } = useTheme(), { width } = useWindowDimensions();
  const locale = usePreferences(s => s.locale);
  const [panelWidth, setPanelWidth] = useState(0);
  const columnWidth = width >= 1024 && panelWidth > 0 ? (panelWidth - 16) / 2 : "100%";
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [invite, setInvite] = useState(false),
    [message, setMessage] = useState("");
  return (
    <View onLayout={event => setPanelWidth(event.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      {permits(org, ["VIEW_BILLING"]) ? <View style={{ width: "100%" }}><CustomerCards customerId={c.id} /></View> : null}
      {c.shares_account_contacts && c.user ? <View style={{ width: columnWidth }}><CustomerAccountProfile customer={c} /></View> : null}
      <View style={{ width: columnWidth }}><CustomerSection
        title={t("Portal Account")}
        description={t("Customer self-serve connection.")}
      >
        {c.is_linked ? (
          <>
            <Label>
              {c.user
                ? [c.user.first_name, c.user.last_name]
                    .filter(Boolean)
                    .join(" ")
                : t("Connected customer account")}
            </Label>
            <Muted>
              {t(
                c.shares_account_contacts
                  ? "They share account contact details with this business."
                  : "Connected, but account contact details are private.",
              )}
            </Muted>
          </>
        ) : (
          <Muted>{t("No linked account yet.")}</Muted>
        )}
        {c.pending_invite ? (
          <Muted>
            {t("Invitation pending")} ·{" "}
            {new Date(c.pending_invite.expires_at).toLocaleString(locale)}
          </Muted>
        ) : null}
        {message ? <Label>{message}</Label> : null}
        {!c.is_linked && permits(org, ["UPDATE_CUSTOMER"]) ? (
          <Button
            variant="outline"
            label={t(
              c.pending_invite ? "Resend invitation" : "Invite customer",
            )}
            onPress={() => setInvite(true)}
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
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "space-between" }}><Label numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 12, fontFamily: fonts.medium }}>{invite.email || t("No email")}</Label>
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
                {t("Sent")} {new Date(invite.created_at).toLocaleDateString(locale)}
              </Muted>
            </View>
          ))
        ) : (
          <Muted>{t("No invitations sent.")}</Muted>
        )}
      </CustomerSection></View>
      <SheetPresence>{invite ? (
        <FormSheet
          title="Invite customer"
          description="Send an email invitation to connect this customer to their portal account."
          permissions={["UPDATE_CUSTOMER"]}
          fields={[
            {
              key: "email",
              label: "Email address",
              initial: c.primary_email ?? "",
              required: true,
              maxLength: 254,
            },
            { key: "message", label: "Message", maxLength: 1000 },
          ]}
          onClose={() => setInvite(false)}
          write={async (v) => {
            await api.post(`/orgs/${org.id}/customers/${c.id}/invite`, {
              email: String(v.email).trim(),
              message: String(v.message).trim() || undefined,
            });
            setMessage(t("Invitation sent"));
          }}
        />
      ) : null}</SheetPresence>
    </View>
  );
}
function CustomerCards({ customerId }: { customerId: string }) {
  const now = useNow(), locale = usePreferences(s => s.locale), { colors } = useTheme();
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
      q.state.data?.some((r) => r.status === "PROCESSING") ? 3000 : false,
  });
  const create = useWorkspaceAction(["MANAGE_BILLING"]);
  const [sendEmail, setSendEmail] = useState(false);
  const canEdit = permits(org, ["MANAGE_BILLING"]);
  async function requestCard() {
    const result = await create.run(async () => {
      // Refresh before creating so an already-open link is reused after another device acts.
      const { data: current } = await api.get<CardSaveRequest[]>(`${base}/card-requests`);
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
          <View key={c.id} style={{ borderWidth: 1, borderColor: colors.border, backgroundColor: colors["surface-soft"], borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <CreditCard size={16} color={colors["text-muted"]} />
              <View style={{ flex: 1, gap: 3 }}>
                <Label style={{ fontSize: 14, fontFamily: fonts.medium }}>{c.card_brand} •••• {c.card_last4}</Label>
                {c.consent_source === "DATION_WALLET" ? <Muted style={{ fontSize: 12 }}>{t("Authorized from Dation wallet for this business")}</Muted> : null}
                <Muted style={{ fontSize: 12 }}>{c.authorized_booking_ids?.length ? t("Authorized only for a specific booking") : t("Saved {{date}}", { date: new Date(c.saved_at).toLocaleDateString(locale) })}</Muted>
              </View>
              {c.authorized_booking_ids?.length || c.is_default ? <Label style={{ fontSize: 10, fontFamily: fonts.semibold, color: colors.brand }}>{t(c.authorized_booking_ids?.length ? "Booking only" : "Default")}</Label> : null}
            </View>
            {canEdit ? <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
              {!c.is_default && !c.authorized_booking_ids?.length ? <Button size="sm" variant="ghost" label={t("Make default")} onPress={() => setMode({ kind: "default", id: c.id, label: `${c.card_brand} •••• ${c.card_last4}` })} /> : null}
              <Button size="sm" variant="ghost" label={t("Remove card")} leading={<Trash2 size={14} color={colors.danger} />} onPress={() => setMode({ kind: "remove", id: c.id, label: `${c.card_brand} •••• ${c.card_last4}` })} />
            </View> : null}
          </View>
        ))}
        {cards.data && !cards.data.length ? (
          <Muted>{t("No cards saved yet. A card is saved when a customer opts in at checkout.")}</Muted>
        ) : null}
        {canEdit && !activeRequest ? (
          <View style={{ gap: 8, borderTopWidth: 1, borderColor: colors.border, paddingTop: 16 }}>
            <Button variant="secondary" leading={<QrCode size={16} color={colors.text} />}
              disabled={requests.isPending || !!requests.error || create.uncertain}
              loading={create.busy} label={t("Request card save")} onPress={() => requestCard()} />
            <ToggleField label={t("Also email the link to the customer")} value={sendEmail}
              disabled={create.busy || create.uncertain} onChange={setSendEmail}
              leading={<Mail size={14} color={colors["text-muted"]} />} />
          </View>
        ) : null}
        <ActionFeedback action={create} />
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
            <StatusBadge status={r.status === "OPEN" && Date.parse(r.expires_at) <= now ? "EXPIRED" : r.status} />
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
                    onPress={() =>
                      setMode({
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
          title={
            mode.kind === "default"
                ? "Set as default"
                : mode.kind === "remove"
                  ? "Remove card"
                  : "Cancel link"
          }
          description={
            mode.kind === "remove"
              ? "Removing this card can invalidate booking guarantees. Payments already made are unchanged."
              : mode.label
          }
          permissions={["MANAGE_BILLING"]}
          fields={[]}
          onClose={() => setMode(null)}
          write={async () => {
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
          {canShare && isSafeLink(currentShare!.card_save_url) ? (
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
              {canEdit ? <Button variant="ghost" label={t("Cancel this request")} onPress={() => setMode({ kind: "cancel", id: currentShare!.id, label: t("Cancel this card-save link?") })} /> : null}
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
