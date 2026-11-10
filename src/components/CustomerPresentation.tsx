import type { PropsWithChildren } from "react";
import { Image, View, useWindowDimensions } from "react-native";
import { Mail, Phone } from "lucide-react-native";
import { Card, Label, Muted } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { CustomerDetail, MergedContact } from "../types/customer.types";

export function CustomerSection({ title, description, children, unpadded = false, inset = false }: PropsWithChildren<{ title: string; description: string; unpadded?: boolean; inset?: boolean }>) {
  const { colors } = useTheme();
  return <Card style={{ padding: inset ? 20 : 0, gap: inset ? 16 : 0, overflow: "hidden" }}>
    <View style={{ paddingHorizontal: inset ? 0 : 20, paddingVertical: inset ? 0 : 16, borderBottomWidth: inset ? 0 : 1, borderColor: colors.border, gap: 4 }}>
      <Muted style={{ color: colors["text-subtle"], fontSize: 10, fontFamily: fonts.semibold, textTransform: "uppercase", letterSpacing: 1.2 }}>{title}</Muted>
      <Muted style={{ fontSize: 14, lineHeight: 20 }}>{description}</Muted>
    </View>
    <View style={unpadded ? undefined : inset ? { gap: 16 } : { paddingHorizontal: 20, paddingVertical: 16, gap: 12 }}>{children}</View>
  </Card>;
}
export function CustomerContactList({ contacts, kind }: { contacts: MergedContact[]; kind: "emails" | "phones" }) {
  const { colors } = useTheme(), t = useT(), Icon = kind === "emails" ? Mail : Phone;
  if (!contacts.length) return <Muted>{t("No records.")}</Muted>;
  return <View style={{ gap: 8 }}>{contacts.map((contact, index) => <View key={`${contact.source}:${contact.value}:${index}`} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
    <View style={{ paddingTop: 2 }}><Icon size={16} color={colors["text-subtle"]} /></View>
    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
      <Label selectable style={{ fontSize: 14, fontFamily: fonts.medium }}>{contact.value}</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <Muted style={{ fontSize: 12, flexShrink: 1 }}>{contact.label || t(contact.is_primary ? "Primary" : "No label")}</Muted>
    <Label style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, fontSize: 9, fontFamily: fonts.semibold, textTransform: "uppercase", color: contact.source === "account" ? colors.brand : colors["text-muted"], backgroundColor: contact.source === "account" ? colors["brand-subtle"] : colors["surface-soft"] }}>{t(contact.source === "account" ? "Account" : "Business")}</Label>
      </View>
    </View>
  </View>)}</View>;
}
export function SharedCustomerContacts({ customer: c }: { customer: CustomerDetail }) {
  const t = useT(), { colors } = useTheme(), { width } = useWindowDimensions();
  // Shared identity is never inferred from merged/business records.
  const emails = c.shares_account_contacts ? c.account_emails : [];
  const phones = c.shares_account_contacts ? c.account_phones : [];
  return <CustomerSection inset title={t("Shared Account Contacts")} description={t(c.shares_account_contacts ? "Read-only details the customer chose to share from their account." : "The customer has not shared their account contact details.")}>
    {c.shares_account_contacts && c.user?.avatar_url ? <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: colors["surface-soft"], borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
      <Image source={{ uri: c.user.avatar_url }} style={{ width: 56, height: 56, borderRadius: 12 }} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}><Label style={{ fontFamily: fonts.semibold }}>{t("Shared account image")}</Label><Muted style={{ fontSize: 12 }}>{t("Shown because contact sharing is enabled.")}</Muted></View>
    </View> : null}
    {!emails.length && !phones.length ? <Muted>{t(c.shares_account_contacts ? "No extra account contacts are available." : "Only business-entered contacts are visible.")}</Muted> : <View style={{ flexDirection: width >= 768 ? "row" : "column", gap: 12 }}>
      <View style={{ flex: width >= 768 ? 1 : undefined, minWidth: 0 }}><CustomerContactList kind="emails" contacts={emails} /></View>
      <View style={{ flex: width >= 768 ? 1 : undefined, minWidth: 0 }}><CustomerContactList kind="phones" contacts={phones} /></View>
    </View>}
  </CustomerSection>;
}
export function CustomerAccountAvatar({ customer: c }: { customer: CustomerDetail }) {
  const { colors } = useTheme();
  const image = c.shares_account_contacts ? c.user?.avatar_url : null;
  const style = { width: 44, height: 44, borderRadius: 12, flexShrink: 0 };
  return image ? <Image source={{ uri: image }} style={style} /> : <View style={{ ...style, alignItems: "center", justifyContent: "center", backgroundColor: colors["brand-subtle"] }}>
    <Label allowFontScaling={false} style={{ color: colors.brand, fontSize: 14, fontFamily: fonts.bold }}>{(c.first_name || "C").charAt(0).toUpperCase()}</Label>
  </View>;
}
export function CustomerAccountProfile({ customer: c }: { customer: CustomerDetail }) {
  const t = useT(), locale = usePreferences(s => s.locale), { colors } = useTheme();
  if (!c.shares_account_contacts || !c.user) return null;
  return <CustomerSection title={t("Account Profile")} description={t("Shared from the customer's user account.")}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <CustomerAccountAvatar customer={c} />
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Label style={{ fontFamily: fonts.semibold, fontSize: 14 }}>{[c.user.first_name,c.user.last_name].filter(Boolean).join(" ")}</Label>
        <Muted style={{ fontSize: 12 }}>{c.user.verified_at ? t("Verified {{date}}", {date: new Date(c.user.verified_at).toLocaleDateString(locale)}) : t("Connected customer account")}</Muted>
      </View>
    </View>
    <View style={{ gap: 8 }}>{[...c.account_emails.map(contact => ({ ...contact, kind: "email" })), ...c.account_phones.map(contact => ({ ...contact, kind: "phone" }))].slice(0, 4).map((contact, index) => {
      const Icon = contact.kind === "email" ? Mail : Phone;
      return <View key={`${contact.kind}:${contact.value}:${index}`} style={{ flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, backgroundColor: colors["surface-soft"], paddingHorizontal: 12, paddingVertical: 8 }}>
        <Icon size={14} color={colors["text-subtle"]} /><Label selectable style={{ flex: 1, minWidth: 0, fontSize: 12 }}>{contact.value}</Label>
      </View>;
    })}</View>
  </CustomerSection>;
}
