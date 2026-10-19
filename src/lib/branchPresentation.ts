type ScheduleBlock = { day_of_week: number; start: string; end: string };

/** Match the website: Monday first, with split shifts grouped under one day. */
export function summarizeBranchSchedule(
  blocks: readonly ScheduleBlock[],
  translate: (label: string) => string,
): string {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return [1, 2, 3, 4, 5, 6, 0]
    .flatMap((day) => {
      const ranges = blocks.filter((block) => block.day_of_week === day);
      return ranges.length
        ? [`${translate(labels[day])} ${ranges.map((range) => `${range.start}-${range.end}`).join(", ")}`]
        : [];
    })
    .join(" · ");
}
