import type { Booking } from "../types/booking.types";
import type { Paginated } from "../types/pagination.types";
export interface CalendarWorker {
  id: string;
  is_active: boolean;
  invite_status: string;
  user: { first_name: string; last_name: string };
  profession: string | null;
  avatar_url: string | null;
  schedule_blocks: { day_of_week: number; start: string; end: string }[];
  branch_id: string;
  branch_name: string;
  timezone: string;
}
// Reuse ICU formatters across a calendar render; constructing one per timestamp
// is expensive on Hermes. Bounded by timezone/type, with no booking data retained.
const calendarFormatters = new Map<string, Intl.DateTimeFormat>();
function calendarFormatter(timezone: string, kind: "date" | "time") {
  const key = `${kind}:${timezone}`;
  let formatter = calendarFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", kind === "date" ? {
      timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
    } : { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    if (calendarFormatters.size >= 64) calendarFormatters.delete(calendarFormatters.keys().next().value!);
    calendarFormatters.set(key, formatter);
  }
  return formatter;
}
export function localDate(value: Date, timezone: string) {
  const parts = calendarFormatter(timezone, "date").formatToParts(value);
  return ["year", "month", "day"].map(type => parts.find(p => p.type === type)!.value).join("-");
}
export function localMinutes(iso: string, timezone: string) {
  const parts = calendarFormatter(timezone, "time").formatToParts(new Date(iso));
  return Number(parts.find(p => p.type === "hour")!.value) * 60 + Number(parts.find(p => p.type === "minute")!.value);
}
export function validCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const d = new Date(value + "T12:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
export function shiftDate(date: string, days: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export async function allCalendarPages<T extends { id: string }>(
  load: (page: number) => Promise<Paginated<T>>,
) {
  const items = new Map<string, T>();
  for (let page = 1; ; page++) {
    const result = await load(page);
    for (const item of result.items) items.set(item.id, item);
    if (!result.has_more) return [...items.values()];
    // Never present a truncated day as a complete calendar.
    if (!result.items.length || page >= 1000)
      throw new Error("Incomplete calendar response");
  }
}
export type CalendarEvent = Booking & {
  attendee_count?: number;
  start: number;
  end: number;
  blockStart: number;
  blockEnd: number;
  lane: number;
};
export function calendarEvents(
  bookings: Booking[],
  date: string,
  timezone: string,
): CalendarEvent[] {
  const classes = new Map<string, Booking[]>(),
    singles: (Booking & { attendee_count?: number })[] = [];
  for (const booking of bookings) {
    if (booking.class_session_id) {
      const key =
        booking.branch_id +
        ":" +
        booking.worker_id +
        ":" +
        booking.class_session_id;
      classes.set(key, [...(classes.get(key) ?? []), booking]);
    } else singles.push(booking);
  }
  for (const members of classes.values())
    singles.push({
      ...(members.find((b) => b.status !== "CANCELLED") ?? members[0]),
      attendee_count: members.length,
    });
  const day = Date.parse(date + "T00:00:00Z");
  const events = singles
    .map((b) => {
      const dayOffset =
        (Date.parse(localDate(new Date(b.starts_at), timezone) + "T00:00:00Z") -
          day) /
        86400000;
      const start = dayOffset * 1440 + localMinutes(b.starts_at, timezone);
      const endIso =
        b.ends_at ||
        new Date(
          Date.parse(b.starts_at) + b.duration_minutes * 60000,
        ).toISOString();
      const endDayOffset =
        (Date.parse(localDate(new Date(endIso), timezone) + "T00:00:00Z") -
          day) /
        86400000;
      const localEnd = endDayOffset * 1440 + localMinutes(endIso, timezone);
      // A repeated fall-back hour cannot be represented twice on a 24h wall-clock grid.
      // Keep a positive block; its accessible label still uses the real start time.
      const end = localEnd > start ? localEnd : start + b.duration_minutes;
      return {
        ...b,
        start: Math.max(0, start),
        end: Math.min(1440, end),
        blockStart: Math.max(0, start - b.buffer_before_minutes),
        blockEnd: Math.min(1440, end + b.buffer_after_minutes),
        lane: 0,
      };
    })
    .filter((b) => b.end > b.start)
    .sort((a, b) => a.blockStart - b.blockStart || a.id.localeCompare(b.id));
  const lanes: number[] = [];
  for (const event of events) {
    let lane = lanes.findIndex((end) => end <= event.blockStart);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = event.blockEnd;
    event.lane = lane;
  }
  return events;
}
export function calendarRows(bookings: Booking[], workers: CalendarWorker[]) {
  const rows = new Map<string, CalendarWorker>();
  for (const worker of workers)
    if (worker.is_active && worker.invite_status === "ACCEPTED")
      rows.set(worker.branch_id + ":" + worker.id, worker);
  for (const b of bookings) {
    const key = b.branch_id + ":" + b.worker_id;
    if (!rows.has(key))
      rows.set(key, {
        id: b.worker_id,
        branch_id: b.branch_id,
        branch_name: b.branch_name_snapshot,
        timezone: b.branch_timezone_snapshot,
        user: { first_name: b.worker_name_snapshot, last_name: "" },
        profession: null,
        avatar_url: null,
        is_active: false,
        invite_status: "ACCEPTED",
        schedule_blocks: [],
      });
  }
  return [...rows.values()];
}

/** Allocate widths per overlapping cluster, so unrelated visits keep the full day column. */
export function appointmentLanes<T extends { start: number; end: number }>(
  items: T[],
): (T & { lane: number; laneCount: number })[] {
  const result: (T & { lane: number; laneCount: number })[] = [];
  let cluster: (T & { lane: number })[] = [],
    laneEnds: number[] = [],
    clusterEnd = -Infinity;
  const flush = () => {
    const laneCount = Math.max(1, laneEnds.length);
    result.push(...cluster.map((item) => ({ ...item, laneCount })));
    cluster = [];
    laneEnds = [];
    clusterEnd = -Infinity;
  };
  for (const item of [...items].sort(
    (a, b) => a.start - b.start || a.end - b.end,
  )) {
    if (cluster.length && item.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = item.end;
    clusterEnd = Math.max(clusterEnd, item.end);
    cluster.push({ ...item, lane });
  }
  flush();
  return result;
}
