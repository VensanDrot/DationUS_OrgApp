export type StatusTone = "success" | "warning" | "info" | "danger" | "neutral";
// Same semantic status mapping as the Org website's booking badges.
export function statusTone(status: string): StatusTone {
  switch (status) {
    case "CONFIRMED":
    case "PAID":
    case "ACTIVE":
    case "SUCCEEDED":
    case "SETTLED":
    case "SAVED":
      return "success";
    case "PENDING":
    case "PARTIALLY_PAID":
    case "PAST_DUE":
    case "OPEN":
    case "PAUSED":
      return "warning";
    case "IN_PROGRESS":
    case "PROCESSING":
      return "info";
    case "CANCELLED":
    case "NO_SHOW":
    case "FAILED":
      return "danger";
    default:
      return "neutral";
  }
}
