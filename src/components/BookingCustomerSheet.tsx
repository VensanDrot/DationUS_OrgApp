import { useEffect, useRef, useState } from "react";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { Button, Card, Label, Muted } from "./ui";
import { CheckField } from "./WorkflowControls";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { customerPayload } from "../lib/customerForm";
import { LocalValidationError } from "../lib/validationError";
import { useOrganization, permits } from "../lib/organizations";
import { useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import type { ChoiceItem } from "./Choice";
import type { DuplicateCustomerError } from "../types/customer.types";

const empty = { first: "", last: "", email: "", phone: "", invite: false };
export function BookingCustomerSheet({ onClose, onSelect }: {
  onClose: () => void;
  onSelect: (customer: ChoiceItem) => void;
}) {
  const t = useT();
  const action = useWorkspaceAction(["CREATE_CUSTOMER"]);
  const [draft, setDraft] = useState(empty);
  const [matches, setMatches] = useState<DuplicateCustomerError["matches"]>([]);
  const [discard, setDiscard] = useState(false);
  const flight = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const locked = action.busy || action.uncertain;
  const dirty = JSON.stringify(draft) !== JSON.stringify(empty);
  useUnsavedChanges(dirty ? JSON.stringify(draft) : null, action.busy);
  const current = () => {
    const state = useOrganization.getState();
    return mounted.current && useSession.getState().user?.id === action.user.id &&
      state.mode === "management" && state.organization?.id === action.org.id &&
      permits(state.organization, ["CREATE_CUSTOMER"]);
  };
  const close = () => {
    if (flight.current || action.busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  };
  const change = (key: keyof typeof empty, value: string | boolean) => {
    if (locked || flight.current) return;
    setDraft(previous => ({ ...previous, [key]: value }));
    setMatches([]);
    action.clearError();
  };
  async function save(force = false) {
    if (locked || flight.current || !current() || (force && !matches.length)) return;
    flight.current = true;
    const allowDuplicate = force && matches.length > 0;
    try {
      const selected = await action.run(async () => {
        const contact = (value: string) => value.trim() ? [{ value, label: "", primary: true }] : [];
        let body;
        try {
          body = customerPayload({ first: draft.first, last: draft.last, notes: "", emails: contact(draft.email), phones: contact(draft.phone) });
        } catch (error) {
          throw new LocalValidationError(error instanceof Error ? error.message : "Check the name and notes.");
        }
        setMatches([]);
        try {
          const { data } = await action.api.post<{ id: string }>(`/orgs/${action.org.id}/customers`, {
            ...body, send_invite: draft.invite && body.emails.length > 0,
          }, { params: allowDuplicate ? { force: true } : undefined });
          return { id: data.id, label: [body.first_name, body.last_name].filter(Boolean).join(" ") };
        } catch (error) {
          const failure = error as { response?: { status: number; data?: DuplicateCustomerError } };
          if (current() && failure.response?.status === 409 && Array.isArray(failure.response.data?.matches)) {
            setMatches(failure.response.data.matches);
          }
          throw error;
        }
      });
      if (selected && current()) { onSelect(selected); onClose(); }
    } finally {
      flight.current = false;
    }
  }
  return <Sheet title={t("New customer")} busy={action.busy} onClose={onClose}
    beforeClose={dirty ? () => setDiscard(true) : undefined}>
    {discard ? <Card>
      <Label accessibilityRole="alert">{t("Discard changes?")}</Label>
      <Muted>{t("You have unsaved changes. Discard them and leave?")}</Muted>
      <Button label={t("Keep editing")} onPress={() => setDiscard(false)} />
      <Button variant="danger" label={t("Discard changes")} disabled={action.busy} onPress={() => { if (!flight.current) onClose(); }} />
    </Card> : null}
    <Muted>{t("Provide at least one email or phone number.")}</Muted>
    <Field label={t("First name")} required maxLength={255} value={draft.first} editable={!locked} onChangeText={v => change("first", v)} />
    <Field label={t("Last name")} maxLength={255} value={draft.last} editable={!locked} onChangeText={v => change("last", v)} />
    <Field keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" label={t("Email address")} maxLength={255} value={draft.email} editable={!locked} onChangeText={v => change("email", v)} />
    <Field keyboardType="phone-pad" autoComplete="tel" label={t("Phone number")} maxLength={20} value={draft.phone} editable={!locked} onChangeText={v => change("phone", v)} />
    <CheckField label={t("Email them an invitation now")} value={draft.invite && !!draft.email.trim()} disabled={locked || !draft.email.trim()} onChange={v => change("invite", v)} />
    <Muted>{t(draft.email.trim() ? "They can set up an account and rebook themselves. Their visit history carries over, and they choose whether to share their own contact details." : "Add an email address to enable this.")}</Muted>
    <ActionFeedback action={action} />
    {matches.length ? <Card>
      <Label>{t("A customer with these contact details already exists.")}</Label>
      {matches.map(match => <Button key={match.id} variant="outline" disabled={locked}
        label={[match.first_name, match.last_name].filter(Boolean).join(" ") + (match.phone || match.email ? ` · ${match.phone || match.email}` : "")}
        onPress={() => {
          if (locked || flight.current || !current()) return;
          onSelect({ id: match.id, label: [match.first_name, match.last_name].filter(Boolean).join(" ") });
          onClose();
        }} />)}
      <Button variant="outline" label={t("Create anyway")} disabled={locked} onPress={() => void save(true)} />
    </Card> : null}
    <Button variant="outline" label={t("Cancel")} disabled={action.busy} onPress={close} />
    <Button label={t("Add customer")} loading={action.busy} disabled={locked || !draft.first.trim()} onPress={() => void save()} />
  </Sheet>;
}
