export type BookingChannel = "WALK_IN" | "PHONE";
export interface OwnBookingPayload {
  branch_id: string;
  service_id: string;
  channel: BookingChannel;
  starts_at?: string;
  customer_id?: string;
  new_customer?: {
    first_name: string;
    last_name?: string;
    email?: string;
    phone?: string;
  };
  customer_notes?: string;
  allow_schedule_override?: boolean;
  override_reason?: string;
  creation_idempotency_key: string;
}
export interface OwnBookingCreated {
  id: string;
  starts_at: string;
  ends_at: string;
  branch_timezone_snapshot: string;
  status: string;
  total_cents: number;
  currency: string;
  customer_name_snapshot: string;
  service_name_snapshot: string;
  intake_channel: BookingChannel;
}
export function bookingDate(timezone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function shouldResolveBookingFailure(status: number | undefined) {
  return status != null && [400, 403, 404, 409, 422].includes(status);
}
export function restoreOwnBooking(
  value: string | null,
): OwnBookingPayload | null {
  if (!value) return null;
  const p = JSON.parse(value) as OwnBookingPayload;
  if (
    !p ||
    typeof p.branch_id !== "string" ||
    typeof p.service_id !== "string" ||
    typeof p.creation_idempotency_key !== "string" ||
    !["WALK_IN", "PHONE"].includes(p.channel) ||
    (!p.customer_id && !p.new_customer)
  )
    throw new Error("Unable to restore booking. Try again.");
  return p;
}

/** Never discard an uncertain request based on the original HTTP error alone. */
export async function resolveBookingDraft(
  payload: OwnBookingPayload,
  resolve: (payload: OwnBookingPayload) => Promise<unknown>,
  clear: () => void | Promise<void>,
): Promise<"CREATED" | "CANCELLED"> {
  const result = await resolve(payload);
  if (
    !result ||
    typeof result !== "object" ||
    !("status" in result) ||
    (result.status !== "CREATED" && result.status !== "CANCELLED")
  ) {
    throw new Error("Unable to confirm booking request. Try again.");
  }
  await clear();
  return result.status;
}

export function workerAvailabilityMessage(
  channel: BookingChannel,
  status?: string,
  override = false,
) {
  if (status === "PRICE_UNAVAILABLE")
    return "This service has no configured price. Contact your manager.";
  if (status === "DAILY_LIMIT_REACHED")
    return "You have reached the daily limit for this service.";
  if (status === "SERVICE_INACTIVE" || status === "ADDON_UNAVAILABLE")
    return "This service is not available for you at this branch.";
  if (override)
    return "No times can be booked, even outside working hours. Existing bookings, reserved slots, time off and closures remain blocked.";
  if (status === "BRANCH_CLOSED")
    return "This branch has no opening hours on this date.";
  if (status === "NOT_SCHEDULED" || status === "WORKER_UNAVAILABLE")
    return "You are not scheduled to work on this date.";
  return channel === "WALK_IN"
    ? "There isn't enough available time to start this service now. Schedule it for later or check outside working hours."
    : "No available times on this date. Choose another date or check outside working hours.";
}
export function canCheckOutsideHours(status?: string) {
  return ![
    "PRICE_UNAVAILABLE",
    "DAILY_LIMIT_REACHED",
    "SERVICE_INACTIVE",
    "ADDON_UNAVAILABLE",
  ].includes(status ?? "");
}
