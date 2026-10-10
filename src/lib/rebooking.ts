import type { BookingDetail } from "../types/booking.types";

export const bookingCreationPermissions = [
  "CREATE_BOOKING",
  "VIEW_BOOKINGS",
  "VIEW_BRANCHES",
  "VIEW_SERVICES",
  "VIEW_CUSTOMERS",
];

/** Copy identities only. Every new visit needs fresh availability, pricing and payment choices. */
export function rebookingChoices(booking: BookingDetail) {
  if (booking.class_session_id || !booking.customer) return null;
  return {
    customer: {
      id: booking.customer.id,
      label: [booking.customer.first_name, booking.customer.last_name]
        .filter(Boolean)
        .join(" "),
    },
    branch: {
      id: booking.branch_id,
      label: booking.branch_name_snapshot,
      detail: booking.branch_timezone_snapshot,
    },
    service: { id: booking.service_id, label: booking.service_name_snapshot },
    worker: { id: booking.worker_id, label: booking.worker_name_snapshot },
  };
}
