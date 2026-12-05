import { permits, type Organization } from "../organizations";
type Person = { invite_requires_staff_grant?: boolean | null; user: {id: string}; invite_status: string; branches: {id?: string; branch_id?: string; is_active?: boolean}[] };
/** List shortcuts cannot broaden the existing profile mutation permissions. */
export function teamShortcutAllowed(org: Organization | null, actor: string | undefined, kind: "staff" | "worker", person: Person, action: string): boolean {
  if (!org || !actor || !["toggle", "remove", "resend"].includes(action)) return false;
  if (kind === "staff" && actor === person.user.id && action !== "resend") return false;
  if (org.branch_scope && person.branches.some(b => b.is_active !== false && !org.branch_scope!.includes(b.branch_id ?? b.id ?? ""))) return false;
  if (action === "resend") {
    const requiresStaffGrant = kind === "staff" || person.invite_requires_staff_grant !== false;
    return person.invite_status !== "ACCEPTED" && permits(org, requiresStaffGrant ? ["INVITE_WORKER", "ASSIGN_ROLE"] : ["INVITE_WORKER"]);
  }
  if (action === "toggle") return person.invite_status === "ACCEPTED" && permits(org, ["UPDATE_WORKER"]);
  return permits(org, ["DELETE_WORKER"]);
}
