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
import { PageHeader, ErrorState } from "./PageElements";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import {
  customerDraft,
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
  if (id && !q.data)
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
  return <Form key={`${org.id}:${user.id}:${id ?? "new"}`} customer={q.data} />;
}
function Form({ customer }: { customer?: CustomerDetail }) {
  const t = useT();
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
  const [sendInvite, setSendInvite] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const [matches, setMatches] = useState<DuplicateCustomerError["matches"]>([]);
  const suggestions = useCustomerDuplicateCheck(
    draft,
    !customer && !busy && !uncertain,
  );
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
    if (flight.current || busy || uncertain || saved || !allowed()) return;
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
          });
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
      )
        setMatches(failure.response.data.matches);
      setError(errorText(e, t("Unable to save. Try again.")));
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
      {uncertain ? (
        <Card>
          <Label accessibilityRole="alert">
            {t(
              "We could not confirm whether the save completed. Check the customer list before trying again.",
            )}
          </Label>
          <Button
            label={t("Check customers")}
            onPress={() => router.replace("/customers")}
          />
        </Card>
      ) : null}
      <Card title={t("Name")}>
        <ResponsiveFields columns={2}>
          <Field
            required
            label={t("First name")}
            value={draft.first}
            maxLength={255}
            editable={!busy && !uncertain}
            onChangeText={(first) => change({ ...draft, first })}
          />
          <Field
            label={t("Last name")}
            value={draft.last}
            maxLength={255}
            editable={!busy && !uncertain}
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
          disabled={busy || uncertain}
          onChange={(v) => setActive(v.id === "true")}
        />
      </Card>
      {!dismissed && suggestions.matches.length ? (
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
            onPress={() => setDismissed(true)}
          />
        </Card>
      ) : null}
      <Card title={t("Contact")}>
        {(["phones", "emails"] as const).map((kind) => (
          <CustomerContactRows
            key={kind}
            kind={kind}
            rows={draft[kind]}
            disabled={busy || uncertain}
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
          editable={!busy && !uncertain}
          onChangeText={(notes) => change({ ...draft, notes })}
        />
      </Card>
      {!customer ? (
        <Card>
          <Label>{t("Portal account")}</Label>
          <ToggleField
            label={t("Email them an invitation now")}
            value={sendInvite && inviteEnabled}
            disabled={!inviteEnabled || busy || uncertain}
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
      {error && !uncertain ? (
        <Label accessibilityRole="alert">{error}</Label>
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
              disabled={busy || uncertain}
              loading={busy}
              onPress={() => void save(true)}
            />
          ) : null}
        </Card>
      ) : null}
      <ScreenFooter>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button
            label={t(customer ? "Save changes" : "Add customer")}
            loading={busy}
            disabled={uncertain || !dirty || !draft.first.trim()}
            onPress={() => void save()}
          />
          <Button
            variant="outline"
            label={t("Cancel")}
            disabled={busy}
            onPress={() => router.replace("/customers")}
          />
        </View>
      </ScreenFooter>
    </Screen>
  );
}
