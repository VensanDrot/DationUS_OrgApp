import type { WorkerSchedule } from "../types/schedule.types";
const hhmmMinutes = (value:string) => Number(value.slice(0,2))*60+Number(value.slice(3,5));
const weekday = (day: string) => new Date(day+"T12:00:00Z").getUTCDay();
const datePart = (value: string | null) => value?.slice(0, 10) ?? null;
const exceptionIncludes = (day: string, exception: WorkerSchedule["exceptions"][number]) => {
  const start = datePart(exception.start_date)!;
  const end = datePart(exception.end_date)!;
  if (exception.recurrence !== "YEARLY") return day >= start && day <= end;
  const currentMonthDay = day.slice(5);
  const startMonthDay = start.slice(5);
  const endMonthDay = end.slice(5);
  return startMonthDay <= endMonthDay
    ? currentMonthDay >= startMonthDay && currentMonthDay <= endMonthDay
    : currentMonthDay >= startMonthDay || currentMonthDay <= endMonthDay;
};
export const scheduleRanges = (schedule: WorkerSchedule | undefined, day: string) => {
  if (!schedule) return [] as { start: number; end: number }[];
  const applicable = schedule.exceptions.filter((exception) => exceptionIncludes(day, exception));
  const globalException = applicable.find((exception) => exception.branch_id == null);
  if (globalException?.type === "OFF") return [];
  if (globalException?.type === "CUSTOM_HOURS" && globalException.start && globalException.end) {
    return [{ start: hhmmMinutes(globalException.start), end: hhmmMinutes(globalException.end) }];
  }
  const byBranch = new Map<string, { start: number; end: number }[]>();
  const branches = new Set([
    ...schedule.blocks.map(block => block.branch_id),
    ...applicable.flatMap(exception => exception.branch_id ? [exception.branch_id] : []),
  ]);
  for (const branchId of branches) {
    const exception = applicable.find(item => item.branch_id === branchId);
    if (exception?.type === "OFF") continue;
    if (exception?.type === "CUSTOM_HOURS" && exception.start && exception.end) {
      byBranch.set(branchId, [{ start: hhmmMinutes(exception.start), end: hhmmMinutes(exception.end) }]);
      continue;
    }
    const ranges = schedule.blocks.filter(block => {
      const effectiveFrom = datePart(block.effective_from);
      const effectiveTo = datePart(block.effective_to);
      return block.branch_id === branchId && block.day_of_week === weekday(day)
        && (!effectiveFrom || day >= effectiveFrom) && (!effectiveTo || day <= effectiveTo);
    }).map(block => ({ start: hhmmMinutes(block.start), end: hhmmMinutes(block.end) }));
    byBranch.set(branchId, ranges);
  }
  const ranges = [...byBranch.values()].flat().sort((a, b) => a.start - b.start);
  return ranges.reduce<{ start: number; end: number }[]>((merged, range) => {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
    return merged;
  }, []);
};
