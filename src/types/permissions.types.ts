export type PermissionEffect = "ALLOW" | "DENY";

export type OrgPermission =
  | "MANAGE_INTAKE"
  | "VIEW_INTAKE"
  | "REVIEW_INTAKE"
  | "VIEW_BRANCHES"
  | "CREATE_BRANCH"
  | "UPDATE_BRANCH"
  | "DELETE_BRANCH"
  | "VIEW_WORKERS"
  | "CREATE_WORKER"
  | "UPDATE_WORKER"
  | "DELETE_WORKER"
  | "INVITE_WORKER"
  | "ASSIGN_WORKER"
  | "VIEW_SERVICES"
  | "CREATE_SERVICE"
  | "UPDATE_SERVICE"
  | "DELETE_SERVICE"
  | "VIEW_BOOKINGS"
  | "CREATE_BOOKING"
  | "UPDATE_BOOKING"
  | "CANCEL_BOOKING"
  | "VIEW_CUSTOMERS"
  | "CREATE_CUSTOMER"
  | "UPDATE_CUSTOMER"
  | "DELETE_CUSTOMER"
  | "VIEW_SCHEDULES"
  | "MANAGE_SCHEDULES"
  | "VIEW_REPORTS"
  | "VIEW_BILLING"
  | "RECORD_PAYMENT"
  | "MANAGE_BILLING"
  | "VIEW_ROLES"
  | "CREATE_ROLE"
  | "UPDATE_ROLE"
  | "DELETE_ROLE"
  | "ASSIGN_ROLE"
  | "MANAGE_ORG_SETTINGS";

export interface OrgRole {
  id: string;
  name: string;
  description: string | null;
  is_fixed: boolean;
  is_active: boolean;
  is_custom: boolean;
  permissions: OrgPermission[];
  member_count: number;
}

export interface PermissionCatalog {
  permissions: OrgPermission[];
  dependencies: Partial<Record<OrgPermission, OrgPermission[]>>;
}

export interface MemberPermissionDetails {
  member: {
    id: string;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      email: string | null;
    };
    role: { id: string; name: string; is_fixed: boolean };
  };
  role_permissions: OrgPermission[];
  overrides: {
    permission: OrgPermission;
    effect: PermissionEffect;
    created_at?: string;
    created_by?: string | null;
  }[];
  effective_permissions: OrgPermission[];
}

export interface OrgRoleAuditEvent {
  id: string;
  batch_id: string | null;
  kind: "ROLE" | "PERMISSION";
  action: string;
  permission: OrgPermission | null;
  old_name: string | null;
  new_name: string | null;
  old_description: string | null;
  new_description: string | null;
  reason: string | null;
  changed_at: string;
  actor: { id: string; name: string; email: string | null } | null;
}

export interface OrgRoleAuditResponse {
  events: OrgRoleAuditEvent[];
}

export interface AuditNamedEntity {
  id: string;
  name: string;
}
export interface MemberAccessAuditDetails {
  role: { from: AuditNamedEntity | null; to: AuditNamedEntity | null } | null;
  branches: { from: AuditNamedEntity[] | null; to: AuditNamedEntity[] } | null;
  permission_exceptions: { from: number; to: number } | null;
}

export interface MemberAccessAuditEvent {
  id: string;
  kind: "MEMBER" | "PERMISSION";
  action: string;
  permission: OrgPermission | null;
  old_effect: PermissionEffect | null;
  new_effect: PermissionEffect | null;
  changes: unknown;
  details: MemberAccessAuditDetails | null;
  reason: string | null;
  changed_at: string;
  actor: { id: string; name: string; email: string | null } | null;
}

export interface MemberAccessAuditResponse {
  events: MemberAccessAuditEvent[];
}
