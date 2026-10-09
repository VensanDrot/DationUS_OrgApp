import type { CustomerDetail } from "../types/customer.types";
export type ContactDraft = { value: string; label: string; primary: boolean };
export type CustomerDraft = {
  first: string;
  last: string;
  notes: string;
  emails: ContactDraft[];
  phones: ContactDraft[];
};
export function customerDraft(customer?: CustomerDetail): CustomerDraft {
  return {
    first: customer?.first_name ?? "",
    last: customer?.last_name ?? "",
    notes: customer?.notes ?? "",
    emails:
      customer?.emails.map((e) => ({
        value: e.email,
        label: e.label ?? "",
        primary: e.is_primary,
      })) ?? [],
    phones:
      customer?.phones.map((e) => ({
        value: e.phone,
        label: e.label ?? "",
        primary: e.is_primary,
      })) ?? [],
  };
}
export function customerPayload(draft: CustomerDraft) {
  if (
    !draft.first.trim() ||
    draft.first.trim().length > 255 ||
    draft.last.trim().length > 255 ||
    draft.notes.length > 1000
  )
    throw new Error("Check the name and notes.");
  const contacts = (rows: ContactDraft[], email: boolean) => {
    if (rows.length > 10)
      throw new Error("Use at most 10 contacts of each type.");
    const result = rows.map((row) => ({
      value: row.value.trim(),
      label: row.label.trim() || null,
      is_primary: row.primary,
    }));
    for (const row of result) {
      if (row.label && row.label.length > 50)
        throw new Error("Contact labels must be 50 characters or fewer.");
      if (
        email
          ? row.value.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.value)
          : row.value.length < 5 || row.value.length > 20
      )
        throw new Error(
          email
            ? "Enter a valid email address."
            : "Enter a phone number with 5–20 characters.",
        );
    }
    if (
      new Set(result.map((r) => r.value.toLowerCase())).size !== result.length
    )
      throw new Error("Remove duplicate contacts.");
    const primary = Math.max(
      0,
      result.findIndex((row) => row.is_primary),
    );
    return result.map((row, index) => ({
      ...row,
      is_primary: index === primary,
    }));
  };
  const emails = contacts(draft.emails, true).map(({ value, ...row }) => ({
    ...row,
    email: value,
  }));
  const phones = contacts(draft.phones, false).map(({ value, ...row }) => ({
    ...row,
    phone: value,
  }));
  if (!emails.length && !phones.length)
    throw new Error("Provide at least one email or phone number.");
  return {
    first_name: draft.first.trim(),
    last_name: draft.last.trim() || null,
    notes: draft.notes.trim() || null,
    emails,
    phones,
  };
}
/** Never replay a customer creation after a transport/server error: it may have committed. */
export function customerWriteUncertain(status?: number) {
  return status == null || status >= 500 || status === 408;
}

/** Match the website's identity-first, debounced duplicate suggestions. */
export function customerSearchTerms(draft: CustomerDraft): string[] {
  const phone = draft.phones
    .find((p) => p.value.replace(/\D/g, "").length >= 5)
    ?.value.trim();
  const email = draft.emails
    .find(
      (e) => e.value.includes("@") && (e.value.split("@")[1]?.length ?? 0) > 1,
    )
    ?.value.trim();
  const name = `${draft.first} ${draft.last}`.trim();
  return [
    ...new Set(
      [phone, email, name.length >= 3 ? name : undefined].filter(
        (v): v is string => !!v,
      ),
    ),
  ].slice(0, 3);
}
export function customerEditorPayload(
  draft: CustomerDraft,
  active: boolean,
  sendInvite: boolean,
  force: boolean,
) {
  const body = customerPayload({
    ...draft,
    emails: draft.emails.filter((r) => r.value.trim()),
    phones: draft.phones.filter((r) => r.value.trim()),
  });
  return {
    ...body,
    is_active: active,
    send_invite: sendInvite && body.emails.length > 0,
    force,
  };
}
