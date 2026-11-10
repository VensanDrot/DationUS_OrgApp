import { isAxiosError } from "axios";
import { CustomerSection, CustomerContactList, SharedCustomerContacts } from "./CustomerPresentation";
import { ScreenFooter } from "./ScreenFooter";
import { CustomerContactRows } from "./CustomerContactRows";
import { useState } from "react";
import { Image, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  Pencil,
  X,
  Save,
  User,
  Mail,
  CreditCard,
  CalendarClock,
  UserCheck,
} from "lucide-react-native";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { PageBackLink } from "./PageBackLink";
import { Tabs, ErrorState } from "./PageElements";
import { TabPanel } from "./TabPanel";
import { LoadingState } from "./LoadingState";
import { CustomerTools } from "./CustomerTools";
import { RelatedBookings } from "./RelatedBookings";
import { OptionPicker } from "./WorkflowControls";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave, useUnsavedStore } from "../lib/unsavedChanges";
import {
  customerDraft,
  customerPayload,
  type CustomerDraft,
} from "../lib/customerForm";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { LocalValidationError } from "../lib/validationError";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { fonts, useTheme } from "../design/theme";
import { showSuccess } from "../lib/toast";
import type { CustomerDetail } from "../types/customer.types";

export function CustomerWorkspace({ id }: { id: string }) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT();
  const query = useQuery({
    queryKey: ["org", org.id, user.id, "customers", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<CustomerDetail>(
          `/orgs/${org.id}/customers/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
  });
  const accessDenied = isAxiosError(query.error) && [401, 403].includes(query.error.response?.status ?? 0);
  if (!query.data || accessDenied)
    return (
      <Screen>
        <PageBackLink href="/customers" label="Back" />
        {query.error ? (
          <ErrorState
            message={errorText(query.error, t("Unable to load. Try again."))}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <LoadingState />
        )}
      </Screen>
    );
  return (
    <CustomerContent key={`${org.id}:${user.id}:${id}`} customer={query.data}
      loadError={query.error ? errorText(query.error, t("Unable to load. Try again.")) : undefined}
      retry={() => void query.refetch()} />
  );
}
function CustomerContent({ customer: c, loadError, retry }: { customer: CustomerDetail; loadError?: string; retry?: () => void }) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    { colors } = useTheme(),
    { width } = useWindowDimensions();
  const action = useWorkspaceAction(["UPDATE_CUSTOMER"]);
  const [tab, setTab] = useState("details"),
    [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => customerDraft(c)),
    [active, setActive] = useState(c.is_active),
    [error, setError] = useState("");
  const [baseline, setBaseline] = useState(() =>
    JSON.stringify({ draft: customerDraft(c), active: c.is_active }),
  );
  const dirty = editing && JSON.stringify({ draft, active }) !== baseline;
  const draftId = useUnsavedChanges(
    dirty ? JSON.stringify({ draft, active }) : null,
    action.busy,
  );
  const locked = action.busy || action.uncertain || !action.allowed || !!loadError;
  const locale = usePreferences((s) => s.locale);
  const name =
    c.shares_account_contacts && c.user
      ? [c.user.first_name, c.user.last_name].filter(Boolean).join(" ")
      : [c.first_name, c.last_name].filter(Boolean).join(" ");
  const change = (next: CustomerDraft) => {
    setDraft(next);
    setError("");
  };
  const startEdit = () => {
    const next = customerDraft(c);
    setDraft(next);
    setActive(c.is_active);
    setBaseline(JSON.stringify({ draft: next, active: c.is_active }));
    setError("");
    setEditing(true);
  };
  async function save() {
    if (locked || !dirty) return;
    let body;
    try {
      body = { ...customerPayload(draft), is_active: active };
    } catch (e) {
      setError(t((e as Error).message));
      setTab(
        /contact|email|phone/i.test((e as Error).message)
          ? "contacts"
          : "details",
      );
      return;
    }
    const result = await action.run(async () => {
      const latest = (
        await api.get<CustomerDetail>(`/orgs/${org.id}/customers/${c.id}`)
      ).data;
      if (
        JSON.stringify({
          draft: customerDraft(latest),
          active: latest.is_active,
        }) !== baseline
      )
        throw new LocalValidationError(
          t("This customer changed. Reopen the customer before saving."),
        );
      const state = useOrganization.getState();
      if (
        state.mode !== "management" ||
        state.organization?.id !== org.id ||
        !permits(state.organization, ["UPDATE_CUSTOMER"]) ||
        useSession.getState().user?.id !== action.user.id
      )
        throw new LocalValidationError(t("Access denied"));
      return api.patch(`/orgs/${org.id}/customers/${c.id}`, body);
    });
    if (result) {
      setEditing(false);
      setError("");
      showSuccess("Customer saved", org.id);
    }
  }
  const detail = (label: string, value: string, input?: React.ReactNode) => (
    <View style={{ gap: 4, flex: width >= 640 ? 1 : undefined, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderRightWidth: width >= 640 && ["First name", "Status"].includes(label) ? 1 : 0, borderColor: colors.border }}>
      <Muted style={{ fontSize: 10, fontFamily: fonts.semibold, textTransform: "uppercase", letterSpacing: 1 }}>{t(label)}</Muted>
      <TabPanel value={editing && input ? "edit" : "view"}>
        {editing && input ? <View style={{ paddingTop: 4 }}>{input}</View> : <Label style={{ fontFamily: fonts.medium, color: value ? colors.text : colors["text-subtle"] }}>{value || t("Not set")}</Label>}
      </TabPanel>
    </View>
  );
  return (
    <Screen maxWidth={1024}>
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      <View style={{ gap: 16, flexDirection: width >= 640 ? "row" : "column", alignItems: width >= 640 ? "flex-start" : undefined }}>
      <View style={{ gap: 12, flex: width >= 640 ? 1 : undefined, minWidth: 0 }}>
      <PageBackLink href="/customers" label="Back" />
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              backgroundColor: colors["brand-subtle"],
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {c.shares_account_contacts && c.user?.avatar_url ? (
              <Image
                source={{ uri: c.user!.avatar_url! }}
                style={{ width: 56, height: 56 }}
              />
            ) : (
              <Label allowFontScaling={false} style={{ fontFamily: fonts.semibold, fontSize: 18 }}>
                {c.first_name.charAt(0).toUpperCase()}
              </Label>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <Label accessibilityRole="header" style={{ fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 }}>{name}</Label>
              {c.is_linked ? <View style={{ flexDirection: "row", gap: 4, alignItems: "center", backgroundColor: colors["success-subtle"], paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}><UserCheck size={12} color={colors.success} /><Label style={{ fontSize: 10, fontFamily: fonts.semibold, color: colors.success, textTransform: "uppercase" }}>{t("Account")}</Label></View> : null}
            </View>
            <Muted style={{ fontSize: 14, lineHeight: 20, marginTop: 2 }}>{c.shares_account_contacts && c.user && name !== [c.first_name,c.last_name].filter(Boolean).join(" ") ? t("Business record: {{name}}", {name:[c.first_name,c.last_name].filter(Boolean).join(" ")}) : t("View contact details, account sharing, and booking activity.")}</Muted>
          </View>
        </View>
      </View>
        {permits(org, ["UPDATE_CUSTOMER"]) ? (
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {editing ? (
              <ScreenFooter>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Button
                    style={width < 640 ? { flex: 1 } : undefined}
                    variant="secondary"
                    label={t("Cancel")}
                    leading={<X size={16} color={colors.text} />}
                    disabled={locked}
                    onPress={() => {
                      setEditing(false);
                      setError("");
                    }}
                  />
                  <Button
                    label={t("Save")}
                    style={width < 640 ? { flex: 1 } : undefined}
                    leading={<Save size={16} color="#fff" />}
                    loading={action.busy}
                    disabled={locked || !dirty}
                    onPress={() => void save()}
                  />
                </View>
              </ScreenFooter>
            ) : (
              <Button
                variant="secondary"
                style={width < 640 ? { flex: 1 } : undefined}
                label={t("Edit")}
                leading={<Pencil size={16} color={colors.text} />}
                disabled={locked}
                onPress={startEdit}
              />
            )}
          </View>
        ) : null}
      </View>
      <Tabs
        value={tab}
        onChange={(next) =>
          requestLeave(
            () => setTab(next),
            Object.keys(useUnsavedStore.getState().entries).filter(
              (id) => id !== draftId,
            ),
          )
        }
        items={[
          {
            value: "details",
            label: t("Details"),
            icon: (
              <User
                size={16}
                color={tab === "details" ? colors.text : colors["text-subtle"]}
              />
            ),
          },
          {
            value: "contacts",
            label: t("Contacts"),
            icon: (
              <Mail
                size={16}
                color={tab === "contacts" ? colors.text : colors["text-subtle"]}
              />
            ),
          },
          {
            value: "account",
            label: t("Account & payments"),
            icon: (
              <CreditCard
                size={16}
                color={tab === "account" ? colors.text : colors["text-subtle"]}
              />
            ),
          },
          {
            value: "bookings",
            label: t("Bookings"),
            icon: (
              <CalendarClock
                size={16}
                color={tab === "bookings" ? colors.text : colors["text-subtle"]}
              />
            ),
          },
        ]}
      />
      {c.duplicate_review.length ? (
        <Card title={t("Possible duplicate customer")}>
          <Muted>
            {t("The records need review before account access can be granted.")}
          </Muted>
          {Array.from(
            new Map(
              c.duplicate_review
                .flatMap((r) => r.candidates)
                .map((candidate) => [candidate.id, candidate]),
            ).values(),
          ).map((candidate) => (
            <Button
              key={candidate.id}
              variant="outline"
              label={t("Compare with {{customer}}", { customer: candidate.name || candidate.email || t("Customer") })}
              onPress={() =>
                requestLeave(() =>
                  router.push({
                    pathname: "/record/[kind]/[id]",
                    params: { kind: "customers", id: candidate.id },
                  }),
                )
              }
            />
          ))}
        </Card>
      ) : null}
      {error ? (
        <Label accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </Label>
      ) : null}
      <ActionFeedback action={action} />
      <TabPanel value={tab} style={{ gap: 16 }}>
        {tab === "details" ? (
          <View style={{ width: "100%", maxWidth: 768 }}><CustomerSection
            unpadded
            title={t("Customer Profile")}
            description={t("Business-owned profile and internal notes.")}
          >
            <View
              style={{
                flexDirection: width >= 640 ? "row" : "column",
                gap: 0,
              }}
            >
              {detail(
                "First name",
                c.first_name,
                <Field
                  hideLabel
                  label={t("First name")}
                  value={draft.first}
                  editable={!locked}
                  onChangeText={(first) => change({ ...draft, first })}
                />,
              )}
              {detail(
                "Last name",
                c.last_name ?? "",
                <Field
                  hideLabel
                  label={t("Last name")}
                  value={draft.last}
                  editable={!locked}
                  onChangeText={(last) => change({ ...draft, last })}
                />,
              )}
            </View>
            <View
              style={{
                flexDirection: width >= 640 ? "row" : "column",
                gap: 0,
              }}
            >
              {detail(
                "Status",
                t(c.is_active ? "Active" : "Inactive"),
                <OptionPicker
                  hideLabel
                  label={t("Status")}
                  value={String(active)}
                  disabled={locked}
                  onChange={(v) => setActive(v === "true")}
                  options={[
                    { value: "true", label: t("Active") },
                    { value: "false", label: t("Inactive") },
                  ]}
                />,
              )}
              {detail(
                "Created",
                new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                  new Date(c.created_at),
                ),
              )}
            </View>
            <View
              style={{
                borderTopWidth: 1,
                borderColor: colors.border,
                paddingHorizontal: 20,
                paddingVertical: 16,
                gap: 8,
              }}
            >
              <Muted style={{ fontSize: 10, fontFamily: fonts.semibold, textTransform: "uppercase", letterSpacing: 1 }}>{t("Notes")}</Muted>
              <TabPanel value={editing ? "edit" : "view"}>{editing ? (
                <Field
                  hideLabel
                  label={t("Notes")}
                  value={draft.notes}
                  multiline
                  maxLength={1000}
                  style={{ minHeight: 100, textAlignVertical: "top" }}
                  editable={!locked}
                  onChangeText={(notes) => change({ ...draft, notes })}
                />
              ) : (
                <Label style={{ color: c.notes ? colors.text : colors["text-subtle"] }}>{c.notes || t("No internal notes yet.")}</Label>
              )}</TabPanel>
            </View>
          </CustomerSection></View>
        ) : null}
        {tab === "contacts" ? (
          <>
            <View style={{ flexDirection: width >= 1024 ? "row" : "column", gap: 16 }}>
              {(["emails", "phones"] as const).map((kind) => (
                <View key={kind} style={{ flex: width >= 1024 ? 1 : undefined, minWidth: 0 }}>
                  <CustomerSection inset title={t(kind === "emails" ? "Business Emails" : "Business Phones")} description={t("Editable records owned by this business.")}>
                    <TabPanel value={editing ? "edit" : "view"}>{editing ? <CustomerContactRows kind={kind} rows={draft[kind]} disabled={locked} onChange={(rows) => change({ ...draft, [kind]: rows })} /> : <CustomerContactList kind={kind} contacts={kind === "emails" ? c.emails.map(r => ({value:r.email,label:r.label,is_primary:r.is_primary,source:"org"})) : c.phones.map(r => ({value:r.phone,label:r.label,is_primary:r.is_primary,source:"org"}))} />}</TabPanel>
                  </CustomerSection>
                </View>
              ))}
            </View>
            <SharedCustomerContacts customer={c} />
          </>
        ) : null}
        {tab === "account" ? <CustomerTools customer={c} loadError={loadError} retry={retry} /> : null}
        {tab === "bookings" ? <RelatedBookings customerId={c.id} /> : null}
      </TabPanel>
    </Screen>
  );
}
