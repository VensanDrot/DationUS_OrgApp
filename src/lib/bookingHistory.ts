const money = (value: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(
    value / 100,
  );
export function historyValue(
  key: string,
  value: unknown,
  currency: string,
  timezone: string,
  locale: string,
  t: (text: string) => string,
): string {
  if (key === "addons" && Array.isArray(value))
    return value
      .map((item) => {
        if (!item || typeof item !== "object") return String(item);
        const addon = item as {
          name?: string;
          duration_minutes?: number;
          price_cents?: number;
          currency?: string;
        };
        const parts = [
          typeof addon.duration_minutes === "number"
            ? `+${addon.duration_minutes} ${t("min")}`
            : null,
          typeof addon.price_cents === "number"
            ? `+${money(addon.price_cents, addon.currency ?? currency, locale)}`
            : null,
        ].filter(Boolean);
        return `${addon.name ?? t("Add-on")}${parts.length ? ` (${parts.join(", ")})` : ""}`;
      })
      .join("; ");
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    ("from" in value || "to" in value)
  ) {
    const change = value as { from?: unknown; to?: unknown };
    return `${historyValue(key, change.from, currency, timezone, locale, t)} → ${historyValue(key, change.to, currency, timezone, locale, t)}`;
  }
  if (value == null) return "—";
  if (typeof value === "boolean") return t(value ? "Yes" : "No");
  if (typeof value === "number" && /_cents(?:_snapshot)?$/.test(key))
    return money(value, currency, locale);
  if (
    typeof value === "string" &&
    key.endsWith("_at") &&
    Number.isFinite(Date.parse(value))
  )
    return new Date(value).toLocaleString(locale, {
      timeZone: timezone,
      dateStyle: "medium",
      timeStyle: "short",
    });
  if (key === "currency" && typeof value === "string") return value;
  if (typeof value === "string" && /^[A-Z][A-Z_]+$/.test(value))
    return t(
      value
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/^./, (char) => char.toUpperCase()),
    );
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}
