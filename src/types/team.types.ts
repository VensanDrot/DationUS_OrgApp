export type InviteStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export interface TeamBranchSummary {
  id: string;
  name: string;
  is_primary: boolean;
}

export interface MemberSummary {
  id: string;
  is_active: boolean;
  invite_status: InviteStatus;
  created_at: string;
  role: { id: string; name: string };
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    verified_at: string | null;
  };
  avatar_url: string | null;
  branches: TeamBranchSummary[];
}

export interface WorkerSummary {
  invite_requires_staff_grant: boolean | null;
  id: string;
  profession: string | null;
  is_active: boolean;
  invite_status: InviteStatus;
  show_on_booking: boolean;
  created_at: string;
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    verified_at: string | null;
  };
  avatar_url: string | null;
  rating_average: number | null;
  rating_count: number;
  branches: TeamBranchSummary[];
}

export interface LatestInvite {
  id: string;
  expires_at: string;
  accepted_at: string | null;
  declined_at: string | null;
  decline_reason: string | null;
  resent_count: number;
  last_sent_at: string;
  created_at: string;
}

export interface Member {
  id: string;
  is_active: boolean;
  invite_status: InviteStatus;
  created_at: string;
  role: { id: string; name: string };
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    verified_at: string | null;
  };
  avatar_url: string | null;
  branches: { branch_id: string; branch_name: string; is_primary: boolean }[];
  latest_invite: LatestInvite | null;
}

export interface Worker {
  invite_requires_staff_grant: boolean | null;
  id: string;
  profession: string | null;
  about: string | null;
  is_active: boolean;
  invite_status: InviteStatus;
  show_on_booking: boolean;
  accepts_tips: boolean;
  enable_sms: boolean;
  created_at: string;
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    verified_at: string | null;
  };
  avatar_url: string | null;
  branches: {
    id: string;
    branch_id: string;
    branch_name: string;
    is_primary: boolean;
    is_active: boolean;
  }[];
  latest_invite: LatestInvite | null;
  permissions: (
    | "CREATE_OWN_BOOKING"
    | "START_OWN_APPOINTMENT"
    | "COMPLETE_OWN_APPOINTMENT"
    | "MARK_OWN_NO_SHOW"
    | "WAIVE_OWN_NO_SHOW_FEE"
    | "RECORD_OWN_PAYMENT"
    | "SEND_OWN_PAYMENT_LINK"
    | "CHARGE_OWN_SAVED_CARD"
  )[];
}

export interface InviteTeamMemberPayload {
  email: string;
  first_name: string;
  last_name: string;
  message?: string | null;
  as_staff: boolean;
  role_id?: string;
  staff_branch_ids?: string[];
  as_worker: boolean;
  profession?: string | null;
  worker_branch_ids?: string[];
}

export interface InvitePreview {
  email: string;
  inviter_name: string;
  expires_at: string;
  message: string | null;
  organization: { id: string; name: string; logo_url: string | null };
  user: {
    id: string;
    first_name: string;
    last_name: string;
    needs_signup: boolean;
  };
  as_staff: boolean;
  as_worker: boolean;
  staff: {
    role_name: string | null;
    branches: { id: string; name: string }[];
  } | null;
  worker: {
    profession: string | null;
    branches: { id: string; name: string }[];
  } | null;
}
