import type { OrgPermission } from "../types/permissions.types";

export type PermissionDependencies = Partial<
  Record<OrgPermission, OrgPermission[]>
>;

export const setConnectedPermissionState = (
  current: Iterable<OrgPermission>,
  permission: OrgPermission,
  enabled: boolean,
  dependencies: PermissionDependencies,
) => {
  const next = new Set(current);
  const queue = [permission];
  const visited = new Set<OrgPermission>();

  while (queue.length > 0) {
    const candidate = queue.shift()!;
    if (visited.has(candidate)) continue;
    visited.add(candidate);
    if (enabled) {
      next.add(candidate);
      queue.push(...(dependencies[candidate] ?? []));
    } else {
      next.delete(candidate);
      for (const [dependent, requirements] of Object.entries(dependencies) as [
        OrgPermission,
        OrgPermission[],
      ][]) {
        if (requirements.includes(candidate)) queue.push(dependent);
      }
    }
  }
  return next;
};

export const setConnectedGroupState = (
  current: Iterable<OrgPermission>,
  permissions: OrgPermission[],
  enabled: boolean,
  dependencies: PermissionDependencies,
) =>
  permissions.reduce(
    (result, permission) =>
      setConnectedPermissionState(result, permission, enabled, dependencies),
    new Set(current),
  );
