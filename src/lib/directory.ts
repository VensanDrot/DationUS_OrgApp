import { permits, type Organization } from "./organizations";
export type DirectoryKind = "services" | "customers" | "branches" | "workers";
export type DirectoryFilter =
  | "all"
  | "active"
  | "inactive"
  | "linked"
  | "guest";
export type DirectoryAction = "activate" | "deactivate" | "remove";
export function directoryParams(
  kind: DirectoryKind,
  filter: DirectoryFilter,
  category: string,
  programs: boolean,
  page: number,
  pageSize: number,
  search: string,
) {
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    ...(kind === "services"
      ? {
          booking_type: programs ? "CLASS" : "APPOINTMENT",
          active:
            filter === "active" || filter === "inactive" ? filter : undefined,
          category: category || undefined,
        }
      : {}),
    ...(kind === "branches"
      ? {
          is_active:
            filter === "active"
              ? true
              : filter === "inactive"
                ? false
                : undefined,
        }
      : {}),
    ...(kind === "customers"
      ? {
          linked:
            filter === "linked" || filter === "guest" ? filter : undefined,
        }
      : {}),
  };
}
export function canDirectoryAction(
  org: Organization,
  kind: DirectoryKind,
  action: DirectoryAction,
  id: string,
) {
  if (kind === "workers") return false;
  if (kind === "customers" && action !== "remove") return false;
  if (
    kind === "branches" &&
    org.branch_scope !== null &&
    !org.branch_scope.includes(id)
  )
    return false;
  const entity = {
    services: "SERVICE",
    customers: "CUSTOMER",
    branches: "BRANCH",
  }[kind];
  return permits(
    org,
    [`${action === "remove" ? "DELETE" : "UPDATE"}_${entity}`],
    kind === "services",
  );
}
export function directoryMutation(
  kind: DirectoryKind,
  action: DirectoryAction,
  id: string,
  reason: string,
  activationMode: "RESTORE" | "START_FRESH",
) {
  if (kind === "workers" || (kind === "customers" && action !== "remove"))
    throw new Error("Unsupported action");
  const path = `/${kind}/${encodeURIComponent(id)}`;
  if (action === "remove")
    return {
      method: "delete" as const,
      path,
      body:
        kind === "customers" && reason.trim()
          ? { reason: reason.trim() }
          : undefined,
    };
  if (kind === "services") {
    if (action === "deactivate" && !reason.trim())
      throw new Error("Reason is required");
    return {
      method: "post" as const,
      path: path + "/toggle",
      body:
        action === "activate"
          ? { is_active: true, activation_mode: activationMode }
          : { is_active: false, reason: reason.trim() },
    };
  }
  return {
    method: "patch" as const,
    path,
    body: { is_active: action === "activate" },
  };
}
