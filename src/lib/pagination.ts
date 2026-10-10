export function paginationWindow(current: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 5) return Array.from({length: totalPages}, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  const start = Math.max(2, current - 1), end = Math.min(totalPages - 1, current + 1);
  if (start > 2) pages.push("…");
  for (let page = start; page <= end; page++) pages.push(page);
  if (end < totalPages - 1) pages.push("…");
  pages.push(totalPages);
  return pages;
}
export function pageFromInput(input: string, current: number, totalPages: number): number {
  const next = Number(input);
  return /^\d+$/.test(input) && Number.isSafeInteger(next) && next >= 1 && next <= totalPages ? next : current;
}
