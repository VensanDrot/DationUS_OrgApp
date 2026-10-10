import type { DashboardAnalytics } from "../types/dashboard.types";

export function validDashboardDates(from: string, to: string) {
  const validDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };
  const days = (Date.parse(to) - Date.parse(from)) / 86400000;
  return validDate(from) && validDate(to) && days >= 0 && days <= 365;
}

// Include zero and negative settlements; keep an all-zero series finite.
export function chartDomain(values: number[]) {
  let min = 0,
    max = 0;
  for (const value of values)
    if (Number.isFinite(value)) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  if (min === max) return { min: 0, max: 100 };
  const pad = (max - min) * 0.08;
  return { min: min < 0 ? min - pad : 0, max: max > 0 ? max + pad : 0 };
}

export function serviceMix(services: DashboardAnalytics["services"]) {
  const positive = services.filter((s) => s.booking_count > 0);
  const rows = positive.slice(0, 5).map((s) => ({
    id: s.service_id,
    name: s.service_name,
    value: s.booking_count,
    other: false,
  }));
  const remaining = positive
    .slice(5)
    .reduce((sum, s) => sum + s.booking_count, 0);
  if (remaining)
    rows.push({
      id: "__remaining_services",
      name: "Other",
      value: remaining,
      other: true,
    });
  return { rows, total: rows.reduce((sum, s) => sum + s.value, 0) };
}

// Use actual available width, including split-screen, and reserve space for large text.
export function responsiveColumns(
  width: number,
  minWidth = 260,
  max = 3,
  fontScale = 1,
) {
  return Math.max(
    1,
    Math.min(
      max,
      Math.floor((width + 12) / (minWidth * Math.max(1, fontScale) + 12)),
    ),
  );
}

export function chartPointIndex(
  locationX: number,
  left: number,
  plot: number,
  count: number,
) {
  if (!Number.isFinite(locationX) || count < 1 || plot <= 0) return null;
  return Math.max(
    0,
    Math.min(count - 1, Math.round(((locationX - left) / plot) * (count - 1))),
  );
}
