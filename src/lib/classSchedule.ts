export type WeeklySlot = { id: string; weekday: number; time: string };

export const weeklyPatternOccurrences = (weekOf: string, weeks: number, slots: WeeklySlot[]) => {
  const selected = new Date(`${weekOf}T12:00:00Z`);
  if (!weekOf || Number.isNaN(selected.getTime())) return [];
  const firstSunday = new Date(selected);
  firstSunday.setUTCDate(selected.getUTCDate() - selected.getUTCDay());
  return Array.from({ length: weeks }, (_, weekIndex) => slots.map((slot) => {
    const occurrence = new Date(firstSunday);
    occurrence.setUTCDate(firstSunday.getUTCDate() + weekIndex * 7 + slot.weekday);
    return { starts_at: `${occurrence.toISOString().slice(0, 10)}T${slot.time}` };
  })).flat().sort((a, b) => a.starts_at.localeCompare(b.starts_at));
};
