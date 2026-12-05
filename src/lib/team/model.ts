import type { MemberSummary, WorkerSummary } from "../../types/team.types";
import type { OrgRole } from "../../types/permissions.types";
import type { Organization } from "../organizations";
export type TeamPerson = {
  user: MemberSummary["user"];
  avatar_url: string | null;
  staff: MemberSummary | null;
  worker: WorkerSummary | null;
};
export function mergeTeam(
  members: MemberSummary[],
  workers: WorkerSummary[],
): TeamPerson[] {
  const rows = new Map<string, TeamPerson>();
  for (const staff of members)
    rows.set(staff.user.id, {
      user: staff.user,
      avatar_url: staff.avatar_url,
      staff,
      worker: null,
    });
  for (const worker of workers) {
    const row = rows.get(worker.user.id);
    rows.set(worker.user.id, {
      user: worker.user,
      avatar_url: row?.avatar_url ?? worker.avatar_url,
      staff: row?.staff ?? null,
      worker,
    });
  }
  return [...rows.values()];
}
export const humanizeRole = (name: string) =>
  name
    .replace(/^ORG_/, "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());
export const needsBranch = (role: string | undefined, scope: string[] | null) =>
  scope !== null ||
  role === "STAFF" ||
  role === "ORG_STAFF" ||
  role === "BRANCH_MANAGER";
export function assignableRoles(roles: OrgRole[], org: Organization) {
  return roles.filter(
    (role) =>
      role.is_active &&
      org.effective_permissions.includes("ASSIGN_ROLE") &&
      (role.name !== "ORG_OWNER" || (org.role.name === "ORG_OWNER" && org.branch_scope === null)) &&
      role.permissions.every(permission => org.effective_permissions.includes(permission)),
  );
}
