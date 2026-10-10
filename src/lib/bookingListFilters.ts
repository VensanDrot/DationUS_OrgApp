const statuses = new Set([
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);
export function selectedBookingStatuses(value?: string) {
  return [...new Set((value ?? "").split(",").filter((s) => statuses.has(s)))];
}
/** List queries and CSV exports must share one scope, independent of the calendar. */
export function bookingListFilters(value: {
  branch: string;
  worker: string;
  service: string;
  from: string;
  to: string;
  search?: string;
  statuses?: string;
}) {
  return {
    branch_id: value.branch === "ALL" ? undefined : value.branch,
    worker_id: value.worker === "ALL" ? undefined : value.worker,
    service_id: value.service === "ALL" ? undefined : value.service,
    date_from: value.from || undefined,
    date_to: value.to || undefined,
    customer_search: value.search?.trim() || undefined,
    statuses: selectedBookingStatuses(value.statuses).join(",") || undefined,
  };
}
