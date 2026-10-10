import type { Booking } from "../types/booking.types";
export type BookingAction =
  | "CONFIRM"
  | "START"
  | "COMPLETE"
  | "UNDO"
  | "NO_SHOW"
  | "ARRIVED"
  | "RESCHEDULE"
  | "CANCEL";
export const bookingActionLabels: Record<BookingAction, string> = {
  CONFIRM: "Confirm booking",
  START: "Start appointment",
  COMPLETE: "Complete appointment",
  UNDO: "Undo accidental start",
  NO_SHOW: "Mark as no-show",
  ARRIVED: "Customer arrived",
  RESCHEDULE: "Reschedule",
  CANCEL: "Cancel booking",
};
export function managementBookingActions(
  booking: Pick<Booking, "status" | "starts_at" | "class_session_id">,
  update: boolean,
  cancel: boolean,
  now = Date.now(),
): BookingAction[] {
  const result: BookingAction[] = [];
  if (update) {
    if (booking.status === "PENDING") result.push("CONFIRM");
    if (booking.status === "CONFIRMED") {
      result.push("START");
      if (new Date(booking.starts_at).getTime() <= now) result.push("NO_SHOW");
    }
    if (booking.status === "IN_PROGRESS") result.push("COMPLETE", "UNDO");
    if (booking.status === "NO_SHOW") result.push("ARRIVED");
    if (
      !booking.class_session_id &&
      ["PENDING", "CONFIRMED"].includes(booking.status)
    )
      result.push("RESCHEDULE");
  }
  if (
    cancel &&
    ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(booking.status)
  )
    result.push("CANCEL");
  return result;
}
export function bookingStatusPayload(
  action: Exclude<BookingAction, "RESCHEDULE" | "CANCEL">,
  reason: string,
  waive = false,
) {
  const status = {
    CONFIRM: "CONFIRMED",
    START: "IN_PROGRESS",
    COMPLETE: "COMPLETED",
    UNDO: "CONFIRMED",
    NO_SHOW: "NO_SHOW",
    ARRIVED: "IN_PROGRESS",
  }[action];
  const required =
    action === "UNDO" ||
    action === "ARRIVED" ||
    (action === "NO_SHOW" && waive);
  if (required && !reason.trim()) throw new Error("A reason is required.");
  return {
    status,
    ...(reason.trim() ? { reason: reason.trim() } : {}),
    ...(action === "NO_SHOW"
      ? { no_show_fee_action: waive ? "WAIVE" : "APPLY" }
      : {}),
  };
}
export function unconfirmedBookingWrite(status: number | undefined) {
  return status === undefined || status === 408 || status >= 500;
}
