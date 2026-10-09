import { api } from "./session";
import type { Booking } from "../types/booking.types";
import type { Paginated } from "../types/pagination.types";
export async function fetchWorkerBookings(
  orgId: string,
  dates: Record<string, string>,
  signal?: AbortSignal,
) {
  const items: Booking[] = [];
  for (let page = 1; ; page++) {
    const { data } = await api.get<Paginated<Booking>>(
      `/worker/${orgId}/bookings`,
      { params: { ...dates, page, pageSize: 100 }, signal },
    );
    items.push(...data.items);
    if (!data.has_more) break;
  }
  return [...new Map(items.map((item) => [item.id, item])).values()];
}
export function workerDate(timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)!.value)
    .join("-");
}
