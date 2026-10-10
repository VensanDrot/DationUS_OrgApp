import type { BranchAttachment, WorkerAttachment, ServiceAddon, ServiceAddonOverridePayload } from "../types/service.types";
const customized = (value?: ServiceAddonOverridePayload) => !!value && [value.is_available, value.duration_override_minutes, value.price_override_cents].some(v => v != null);
/** Mirrors service → branch → worker inheritance; an override cannot enable a disabled parent. */
export function addonTerms(addon: ServiceAddon, branch?: BranchAttachment, worker?: WorkerAttachment) {
  const inheritedBranch = worker?.branch_id ? addon.branch_overrides?.find(o => o.branch_service.branch_id === worker.branch_id) : undefined;
  const current = branch
    ? addon.branch_overrides?.find(o => o.branch_service_id === branch.id || o.branch_service.branch_id === branch.branch_id)
    : worker ? addon.worker_overrides?.find(o => o.service_worker_id === worker.id || (o.service_worker.worker_id === worker.worker_id && o.service_worker.branch_id === worker.branch_id)) : undefined;
  const inheritedAvailable = addon.is_active !== false && inheritedBranch?.is_available !== false;
  const inheritedDuration = inheritedBranch?.duration_override_minutes ?? addon.duration_minutes;
  const inheritedPrice = inheritedBranch?.price_override_cents ?? addon.price_cents;
  return { current, inheritedAvailable, inheritedDuration, inheritedPrice,
    inheritedSource: customized(inheritedBranch) ? "Branch settings" : "Service default",
    available: inheritedAvailable && current?.is_available !== false,
    duration: current?.duration_override_minutes ?? inheritedDuration,
    price: current?.price_override_cents ?? inheritedPrice,
    customized: customized(current),
  };
}
