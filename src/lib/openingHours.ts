import type { OpeningHoursRange } from "../types/branch.types";
import type { ScheduleException } from "../types/schedule.types";
export type WeekHours = Record<string, OpeningHoursRange[]>;
export type OpeningException = Omit<ScheduleException, "type"> & {
  type: "OFF" | "CLOSED" | "CUSTOM_HOURS";
};
export const weekDays = [1, 2, 3, 4, 5, 6, 0];
export const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export function copyOpeningDay(
  week: WeekHours,
  source: number,
  targets: number[],
): WeekHours {
  const next = { ...week };
  for (const day of targets)
    if (day !== source)
      next[String(day)] = (week[String(source)] ?? []).map((r) => ({ ...r }));
  return next;
}
export function exceptionApplies(exception: OpeningException, date: string) {
  const day = exception.recurrence === "YEARLY" ? date.slice(5, 10) : date;
  const start =
    exception.recurrence === "YEARLY"
      ? exception.start_date.slice(5, 10)
      : exception.start_date.slice(0, 10);
  const end =
    exception.recurrence === "YEARLY"
      ? exception.end_date.slice(5, 10)
      : exception.end_date.slice(0, 10);
  return exception.recurrence === "YEARLY" && start > end
    ? day >= start || day <= end
    : day >= start && day <= end;
}
export function openingForDate(
  week: WeekHours,
  exceptions: OpeningException[],
  date: string,
) {
  const matches = exceptions.filter((e) => exceptionApplies(e, date));
  if (matches.some((e) => e.type === "CLOSED" || e.type === "OFF"))
    return { ranges: [], exceptions: matches };
  const custom = matches.filter(
    (e) => e.type === "CUSTOM_HOURS" && e.start && e.end,
  );
  return {
    ranges: custom.length
      ? custom.map((e) => ({ start: e.start!, end: e.end! }))
      : (week[String(new Date(`${date}T12:00:00Z`).getUTCDay())] ?? []),
    exceptions: matches,
  };
}
export function monthDates(month: string) {
  const start = new Date(`${month}-01T12:00:00Z`);
  const offset = (start.getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(start);
    day.setUTCDate(1 - offset + i);
    return day.toISOString().slice(0, 10);
  });
}
