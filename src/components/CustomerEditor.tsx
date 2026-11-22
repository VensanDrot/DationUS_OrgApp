import { isAxiosError } from "axios";
import { CustomerContactRows } from "./CustomerContactRows";
import { ScreenFooter } from "./ScreenFooter";
import { ResponsiveFields } from "./ResponsiveFields";
import { Choice } from "./Choice";
import { ToggleField } from "./ToggleField";
import { useCustomerDuplicateCheck } from "../hooks/useCustomerDuplicateCheck";
import { showSuccess } from "../lib/toast";
import { LoadingState } from "./LoadingState";
import { BackButton } from "./ListControls";
import { useRef, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { useTheme } from "../design/theme";
import { PageHeader, ErrorState } from "./PageElements";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import {
  customerDraft,
  customerSearchTerms,
  customerEditorPayload,
  customerWriteUncertain,
  type CustomerDraft,
} from "../lib/customerForm";
import type {
  CustomerDetail,
  DuplicateCustomerError,
} from "../types/customer.types";
export function CustomerEditor({ id }: { id?: string }) {
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const t = useT();
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "customers", id],
    enabled: !!id,
    queryFn: async ({ signal }) =>
      (
        await api.get<CustomerDetail>(
          `/orgs/${org.id}/customers/${encodeURIComponent(id!)}`,
          {
            signal,
          },
        )
      ).data,
  });
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  if (id && (!q.data || accessDenied))
    return (
      <Screen>
        <PageHeader title={t("Edit customer")} />
        <BackButton
          label={t("Customers")}
          onPress={() => router.replace("/customers")}
        />
        {q.error ? (
          <ErrorState
            message={errorText(q.error, t("Unable to load. Try again."))}
            onRetry={() => void q.refetch()}
          />
        ) : (
          <LoadingState />
        )}
      </Screen>
    );
  return <Form key={`${org.id}:${user.id}:${id ?? "new"}`} customer={q.data} loadError={id && q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined} retry={() => void q.refetch()} />;
}
function Form({ customer, loadError, retry }: { customer?: CustomerDetail; loadError?: string; retry?: () => void }) {
  const t = useT();
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!;
  const cache = useQueryClient();
  const actor = useSession((s) => s.user?.id),
    flight = useRef(false);
  const allowed = () => {
    const state = useOrganization.getState();
    return (
      useSession.getState().user?.id === actor &&
      state.mode === "management" &&
      state.organization?.id === org.id &&
      permits(state.organization, [
        customer ? "UPDATE_CUSTOMER" : "CREATE_CUSTOMER",
      ])
    );
  };
  const [initial] = useState(() =>
    customer
      ? customerDraft(customer)
      : {
          ...customerDraft(),
          emails: [{ value: "", label: "", primary: true }],
          phones: [{ value: "", label: "", primary: true }],
        },
  );
  const [active, setActive] = useState(customer?.is_active ?? true);
  const [sendInvite, setSendInvite] = useState(false);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const locked = busy || uncertain || !!loadError;
  const [matches, setMatches] = useState<DuplicateCustomerError["matches"]>([]);
  const suggestions = useCustomerDuplicateCheck(
    draft,
    !customer && !busy && !uncertain,
  );
  const duplicateIdentity = JSON.stringify(customerSearchTerms(draft));
  const dirty =
    JSON.stringify(draft) !== JSON.stringify(initial) ||
    active !== (customer?.is_active ?? true);
  const inviteEnabled = draft.emails.some((row) => !!row.value.trim());
  useUnsavedChanges(
    !saved && !uncertain && dirty
      ? JSON.stringify({ draft, active, sendInvite })
      : null,
    busy,
  );
  const change = (next: CustomerDraft) => {
    setDraft(next);
    setError("");
    setMatches([]);
  };
  async function save(force = false) {
    if (flight.current || locked || saved || !allowed()) return;
    let body;
    try {
      body = customerEditorPayload(
        draft,
        active,
        sendInvite,
        !customer && force && matches.length > 0,
      );
    } catch (e) {
      setError(t((e as Error).message));
      return;
    }
    flight.current = true;
    setBusy(true);
    setError("");
    setMatches([]);
    let writing = false;
    try {
      if (customer) {
        const current = (
          await api.get<CustomerDetail>(
            `/orgs/${org.id}/customers/${customer.id}`,
          )
        ).data;
        // Avoid replacing contacts changed while this form was open. The server is still authoritative.
        if (
          JSON.stringify(customerDraft(current)) !== JSON.stringify(initial) ||
          current.is_active !== customer.is_active
        ) {
          setError(
            t("This customer changed. Reopen the customer before saving."),
          );
          return;
        }
      }
      if (!allowed()) return;
      writing = true;
      const response = customer
        ? await api.patch<{ id: string }>(
            `/orgs/${org.id}/customers/${customer.id}`,
            {
              first_name: body.first_name,
              last_name: body.last_name,
              notes: body.notes,
              emails: body.emails,
              phones: body.phones,
              is_active: body.is_active,
            },
          )
        : await api.post<{ id: string }>(`/orgs/${org.id}/customers`, {
            ...body,
          }, { params: body.force ? { force: true } : undefined });
      if (!allowed()) return;
      setSaved(response.data.id);
      showSuccess("Changes saved", org.id);
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
    } catch (e) {
      const failure = e as {
        response?: { status: number; data?: DuplicateCustomerError };
      };
      if (writing && customerWriteUncertain(failure.response?.status)) {
        setUncertain(true);
        void cache.invalidateQueries({ queryKey: ["org", org.id] });
      } else if (
        failure.response?.status === 409 &&
        failure.response.data?.matches
      ) {
        setMatches(failure.response.data.matches);
        setError("");
      } else {
        setError(errorText(e, t("Unable to save. Try again.")));
      }
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  if (saved)
    return (
      <Screen maxWidth={512}>
        <PageHeader
          title={t(customer ? "Customer updated" : "Customer added")}
          description={[draft.first, draft.last].filter(Boolean).join(" ")}
        />
        <Button
          label={t("View customer")}
          onPress={() =>
            router.replace({
              pathname: "/record/[kind]/[id]",
              params: { kind: "customers", id: saved },
            })
          }
        />
        <Button
          variant="outline"
          label={t("Customers")}
          onPress={() => router.replace("/customers")}
        />
      </Screen>
    );
  return (
    <Screen maxWidth={512}>
      <BackButton
        label={t("Customers")}
        disabled={busy}
        onPress={() => router.replace("/customers")}
      />
      <PageHeader
        title={t(customer ? "Edit customer" : "Add customer")}
        description={t("No account needed — they can claim one later.")}
      />
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      <Card title={t("Name")}>
        <ResponsiveFields columns={2}>
          <Field
            required
            label={t("First name")}
            value={draft.first}
            maxLength={255}
            editable={!locked}
            onChangeText={(first) => change({ ...draft, first })}
          />
          <Field
            label={t("Last name")}
            value={draft.last}
            maxLength={255}
            editable={!locked}
            onChangeText={(last) => change({ ...draft, last })}
          />
        </ResponsiveFields>
        <Choice
          label={t("Status")}
          value={{
            id: active ? "true" : "false",
            label: t(active ? "Active" : "Inactive"),
          }}
          queryKey={["customer-status"]}
          load={async () => ({
            items: [
              { label: t("Active"), id: "true" },
              { label: t("Inactive"), id: "false" },
            ],
            has_more: false,
          })}
          disabled={locked}
          onChange={(v) => setActive(v.id === "true")}
        />
      </Card>
      {dismissed !== duplicateIdentity && suggestions.matches.length ? (
        <Card>
          <Label>{t("This might already exist")}</Label>
          <Muted>
            {t(
              "Open an existing customer or continue creating a separate record.",
            )}
          </Muted>
          {suggestions.matches.map((row) => (
            <Button
              key={row.id}
              variant="ghost"
              label={[row.first_name, row.last_name].filter(Boolean).join(" ")}
              onPress={() =>
                router.push({
                  pathname: "/record/[kind]/[id]",
                  params: { kind: "customers", id: row.id },
                })
              }
            />
          ))}
          <Button
            variant="outline"
            label={t("This is a different person")}
            onPress={() => setDismissed(duplicateIdentity)}
          />
        </Card>
      ) : null}
      <Card title={t("Contact")}>
        {(["phones", "emails"] as const).map((kind) => (
          <CustomerContactRows
            key={kind}
            kind={kind}
            rows={draft[kind]}
            disabled={locked}
            onChange={(rows) => change({ ...draft, [kind]: rows })}
          />
        ))}
        <Muted style={{ fontSize: 12 }}>
          {t(
            "At least one contact method is required. The starred entry is used for reminders and invitations.",
          )}
        </Muted>
      </Card>
      <Card>
        <Field
          label={t("Notes")}
          value={draft.notes}
          maxLength={1000}
          multiline
          editable={!locked}
          onChangeText={(notes) => change({ ...draft, notes })}
        />
      </Card>
      {!customer ? (
        <Card>
          <Label>{t("Portal account")}</Label>
          <ToggleField
            label={t("Email them an invitation now")}
            value={sendInvite && inviteEnabled}
            disabled={!inviteEnabled || locked}
            onChange={setSendInvite}
          />
          <Muted>
            {t(
              inviteEnabled
                ? "They can set up an account and rebook themselves. Their visit history carries over, and they choose whether to share their own contact details."
                : "Add an email address to enable this.",
            )}
          </Muted>
        </Card>
      ) : null}
      {matches.length ? (
        <Card>
          <Label>
            {t("A customer with these contact details already exists.")}
          </Label>
          {matches.map((m) => (
            <Button
              key={m.id}
              variant="outline"
              label={[m.first_name, m.last_name].filter(Boolean).join(" ")}
              onPress={() =>
                router.push({
                  pathname: "/record/[kind]/[id]",
                  params: { kind: "customers", id: m.id },
                })
              }
            />
          ))}
          {!customer ? (
            <Button
              label={t("Create anyway")}
              disabled={locked}
              loading={busy}
              onPress={() => void save(true)}
            />
          ) : null}
        </Card>
      ) : null}
      <ScreenFooter>
        {uncertain ? (
          <View style={{ gap: 8 }}>
            <Label accessibilityRole="alert" style={{ color: colors.danger, fontSize: 14 }}>
              {t("We could not confirm whether the save completed. Check the customer list before trying again.")}
            </Label>
            <Button label={t("Check customers")} onPress={() => router.replace("/customers")} />
          </View>
        ) : null}
        {error && !uncertain ? (
          <Label accessibilityRole="alert" style={{ color: colors.danger, marginBottom: 8, fontSize: 14 }}>
            {error}
          </Label>
        ) : null}
        {!uncertain ? <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            style={{ flex: 1, width: 0 }}
            variant="secondary"
            label={t("Cancel")}
            disabled={busy}
            onPress={() => router.replace("/customers")}
          />
          <Button
            style={{ flex: 1, width: 0 }}
            label={t(customer ? "Save changes" : sendInvite && inviteEnabled ? "Add customer and send invitation" : "Add customer")}
            loading={busy}
            disabled={locked || !dirty || !draft.first.trim()}
            onPress={() => void save()}
          />
        </View> : null}
      </ScreenFooter>
    </Screen>
  );
}
