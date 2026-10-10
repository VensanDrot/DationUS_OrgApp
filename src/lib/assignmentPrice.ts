import type { ServicePriceRow } from "../types/service.types";
/** Prices can be scheduled; future rows must not replace the effective price. */
export function activeAssignmentPrice(
  rows: ServicePriceRow[],
  branchId: string,
  workerId: string | undefined,
  now: number,
) {
  return rows
    .filter(
      (p) =>
        p.branch_id === branchId &&
        (p.worker_id ?? null) === (workerId ?? null) &&
        Date.parse(p.active_from) <= now &&
        (p.active_to === null || Date.parse(p.active_to) > now),
    )
    .sort((a, b) => Date.parse(b.active_from) - Date.parse(a.active_from))[0];
}
