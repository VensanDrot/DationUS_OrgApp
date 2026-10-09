import { permits, type Organization } from "./organizations";
export type PhotoKind = "services" | "branches" | "workers" | "categories";
export const photoConfig = {
  services: {
    entity: "SERVICE",
    read: "VIEW_SERVICES",
    write: "UPDATE_SERVICE",
    wide: true,
    title: "Service photos",
  },
  branches: {
    entity: "BRANCH",
    read: "VIEW_BRANCHES",
    write: "UPDATE_BRANCH",
    wide: false,
    title: "Branch photos",
  },
  workers: {
    entity: "WORKER",
    read: "VIEW_WORKERS",
    write: "UPDATE_WORKER",
    wide: false,
    title: "Worker photo",
  },
  categories: {
    entity: "SERVICE_CATEGORY",
    read: "VIEW_SERVICES",
    write: "UPDATE_SERVICE",
    wide: true,
    title: "Category image",
  },
} as const;
export function canManagePhotos(
  org: Organization,
  kind: PhotoKind,
  id: string,
  workerBranches?: { branch_id: string; is_active: boolean }[],
) {
  const c = photoConfig[kind];
  if (!permits(org, [c.read, c.write], c.wide)) return false;
  if (org.branch_scope !== null) {
    if (kind === "branches") return org.branch_scope.includes(id);
    if (kind === "workers")
      return !!workerBranches?.some(
        (b) => b.is_active && org.branch_scope!.includes(b.branch_id),
      );
  }
  return true;
}
export type Gallery = { keys: string[]; urls: string[]; limit: number };
export function galleryChange(
  gallery: Gallery,
  key: string,
  action: "remove" | "cover" | "earlier" | "later",
) {
  const expected = [...gallery.keys],
    keys = [...expected],
    index = keys.indexOf(key);
  if (index < 0) throw new Error("Photos changed. Refresh and try again.");
  if (action === "remove") keys.splice(index, 1);
  else {
    const next =
      action === "cover" ? 0 : index + (action === "earlier" ? -1 : 1);
    if (next < 0 || next >= keys.length || next === index) return null;
    keys.splice(index, 1);
    keys.splice(next, 0, key);
  }
  return { expected, keys };
}
