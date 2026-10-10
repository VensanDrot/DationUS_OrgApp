import { ManagementPaymentRequests } from "./bookings/ManagementPaymentRequests";
import type { Booking } from "../types/booking.types";
export function WorkerPaymentLink({
  booking,
  bookingBlocked,
  onBusyChange,
  onCollectionBlockedChange,
}: {
  booking: Booking;
  bookingBlocked: boolean;
  onBusyChange: (busy: boolean) => void;
  onCollectionBlockedChange: (blocked: boolean) => void;
}) {
  return (
    <ManagementPaymentRequests
      worker
      booking={booking}
      bookingBlocked={bookingBlocked}
      onBusyChange={onBusyChange}
      onCollectionBlockedChange={onCollectionBlockedChange}
    />
  );
}
