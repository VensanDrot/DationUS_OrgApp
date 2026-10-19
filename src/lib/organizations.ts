import { create } from "zustand";
export interface Organization {
  id: string;
  company_name: string;
  slug: string;
  logo_url?: string | null;
  role: { name: string };
  effective_permissions: string[];
  branch_scope: string[] | null;
}
export interface WorkerOrganization {
  id: string;
  company_name: string;
  slug: string;
  logo_url?: string | null;
  worker_id: string;
  profession: string | null;
  permissions: string[];
  branches: {
    id: string;
    name: string;
    timezone: string;
    is_primary: boolean;
  }[];
}
// Preserve unchanged access snapshots so background refreshes do not rerender
// every mounted form/calendar. Any permission, branch or profile change replaces it.
export function reconcileAccess<T extends {id: string}>(previous: T[], incoming: T[]): T[] {
  const byId = new Map(previous.map(item => [item.id, item]));
  const next = incoming.map(item => {
    const old = byId.get(item.id);
    return old && JSON.stringify(old) === JSON.stringify(item) ? old : item;
  });
  return next.length === previous.length && next.every((item, i) => item === previous[i]) ? previous : next;
}
export const useOrganization = create<{
  organization: Organization | null;
  workerOrganization: WorkerOrganization | null;
  mode: "management" | "worker";
  organizations: Organization[];
  workerOrganizations: WorkerOrganization[];
  setAccess: (orgs: Organization[], workers: WorkerOrganization[]) => void;
  openAvailable: () => void;
  select: (organization: Organization | null) => void;
  selectWorker: (organization: WorkerOrganization) => void;
}>((set) => ({
  organization: null,
  workerOrganization: null,
  mode: "management",
  organizations: [],
  workerOrganizations: [],
  setAccess: (organizations, workerOrganizations) =>
    set((state) => {
      const nextOrgs = reconcileAccess(state.organizations, organizations);
      const nextWorkers = reconcileAccess(state.workerOrganizations, workerOrganizations);
      const organization = nextOrgs.find(o => o.id === state.organization?.id) ?? null;
      const workerOrganization = nextWorkers.find(o => o.id === state.workerOrganization?.id) ?? null;
      if (nextOrgs === state.organizations && nextWorkers === state.workerOrganizations &&
          organization === state.organization && workerOrganization === state.workerOrganization) return state;
      return {organizations: nextOrgs, workerOrganizations: nextWorkers, organization, workerOrganization};
    }),
  openAvailable: () =>
    set((state) => {
      if (state.mode === "worker" && state.workerOrganization) return {};
      if (state.mode === "management" && state.organization) return {};
      const organization = state.organization ?? state.organizations[0];
      if (organization) return { organization, mode: "management" as const };
      const workerOrganization =
        state.workerOrganization ?? state.workerOrganizations[0];
      return workerOrganization
        ? { workerOrganization, mode: "worker" as const }
        : {};
    }),
  select: (organization) =>
    set(
      organization
        ? { organization, mode: "management" }
        : {
            organization: null,
            workerOrganization: null,
            organizations: [],
            workerOrganizations: [],
            mode: "management",
          },
    ),
  selectWorker: (workerOrganization) =>
    set({ workerOrganization, mode: "worker" }),
}));
export function permits(
  org: Organization,
  permissions: string[],
  wide = false,
) {
  return (
    (!wide || org.branch_scope === null) &&
    (org.role.name === "ORG_OWNER" ||
      permissions.every((p) => org.effective_permissions.includes(p)))
  );
}
