// Mirrors /orgs/:org_id/customers/*

// The org's own contact records for a client — deliberately separate from the
// person's account identity (user_emails / user_phones), which is used for
// login. A guest has no account at all; a linked customer may still give the
// business a different number than the one on their account.
export interface CustomerEmail {
  id: string;
  email: string;
  label: string | null;
  is_primary: boolean;
}

export interface CustomerPhone {
  id: string;
  phone: string;
  label: string | null;
  is_primary: boolean;
}

export interface CustomerListItem {
  id: string;
  first_name: string;
  last_name: string | null;
  notes: string | null;
  is_active: boolean;
  user_id: string | null;
  is_linked: boolean;
  emails: CustomerEmail[];
  phones: CustomerPhone[];
  primary_email: string | null;
  primary_phone: string | null;
  shares_account_contacts: boolean;
  avatar_url: string | null;
  account_name: string | null;
  account_email: string | null;
  account_phone: string | null;
  created_at: string;
  updated_at: string;
}

// Slim shape returned by the type-ahead used in the booking flow — collapsed to
// the primary contact so the dropdown stays compact.
export interface CustomerSearchResult {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  user_id: string | null;
  is_linked: boolean;
}

export interface CustomerInviteSummary {
  id: string;
  email: string | null;
  expires_at: string;
  accepted_at: string | null;
  declined_at: string | null;
  created_at: string;
  matched_user_id: string | null;
}

// Where a contact came from. Org records are always visible; account contacts
// appear only when the customer granted sharing at accept time.
export interface MergedContact {
  value: string;
  label: string | null;
  is_primary: boolean;
  source: "org" | "account";
}

export interface CustomerDetail extends CustomerListItem {
  organization_id: string;
  created_by: string | null;
  deleted_at: string | null;
  shares_account_contacts: boolean;
  user: {
    id: string;
    first_name: string;
    last_name: string;
    verified_at: string | null;
    avatar_url: string | null;
  } | null;
  merged_emails: MergedContact[];
  merged_phones: MergedContact[];
  account_emails: MergedContact[];
  account_phones: MergedContact[];
  invites: CustomerInviteSummary[];
  pending_invite: CustomerInviteSummary | null;
  duplicate_review: {
    id: string;
    match_reasons: string[];
    created_at: string;
    candidates: {
      id: string;
      name: string;
      email: string | null;
      phone: string | null;
    }[];
  }[];
}

// A saved card-on-file for off-session charges. A customer can have several; at most one is
// `is_default` — that's the only one auto-charges (and the staff "charge saved card" retry)
// ever use. Card numbers are never exposed — last4/brand only, mirroring what Stripe itself
// shows for a saved payment method.
export interface CustomerCard {
  consent_source?: string | null;
  id: string;
  card_last4: string;
  card_brand: string;
  is_default: boolean;
  saved_at: string;
  authorized_booking_ids?: string[];
}

// A staff-generated "save your card" link/QR — no charge involved, for the customer-calls-in
// case. Not tied to any booking, unlike a payment request.
export interface CardSaveRequest {
  id: string;
  organization_id: string;
  customer_id: string;
  status: "OPEN" | "PROCESSING" | "SAVED" | "CANCELLED" | "EXPIRED";
  public_token: string;
  card_save_url: string;
  expires_at: string;
  cancelled_at: string | null;
  saved_at: string | null;
  created_at: string;
  email_sent?: boolean;
}

export interface CustomerHistoryRow {
  id: string;
  customer_id: string;
  action: string;
  changed_by: string | null;
  reason: string | null;
  changes: unknown;
  changed_at: string;
}

// ─── Payloads ───────────────────────────────────────────────────────────────

export interface EmailEntryPayload {
  email: string;
  label?: string | null;
  is_primary?: boolean;
}

export interface PhoneEntryPayload {
  phone: string;
  label?: string | null;
  is_primary?: boolean;
}

export interface CreateCustomerPayload {
  first_name: string;
  last_name?: string | null;
  notes?: string | null;
  is_active?: boolean;
  emails?: EmailEntryPayload[];
  phones?: PhoneEntryPayload[];
  /** Also email a portal invitation as part of creation. Requires an email. */
  send_invite?: boolean;
  invite_message?: string | null;
  /** Skips duplicate detection after the user confirms "create anyway". */
  force?: boolean;
}

export type UpdateCustomerPayload = Partial<
  Omit<CreateCustomerPayload, "force" | "send_invite" | "invite_message">
>;

export interface InviteCustomerPayload {
  email?: string | null;
  message?: string | null;
}

// 409 body returned by create when a contact already exists.
export interface DuplicateCustomerError {
  error: string;
  matches: {
    id: string;
    first_name: string;
    last_name: string | null;
    email: string | null;
    phone: string | null;
  }[];
}
