import { formatDistanceStrict } from "date-fns/formatDistanceStrict";
import { enUS } from "date-fns/locale/en-US";
import { es } from "date-fns/locale/es";
import { ru } from "date-fns/locale/ru";
import { translate, type Locale } from "./i18n";
export type NotificationLocalization = {
  title?: { key: string; values?: Record<string, string> };
  body?: { key: string; values?: Record<string, string> };
};
export function localizedNotification<
  T extends {
    title: string;
    body: string | null;
    localization?: NotificationLocalization;
  },
>(item: T, locale: Locale): T {
  const render = (field: "title" | "body") => {
    const message = item.localization?.[field];
    if (!message) return item[field];
    // Interpolate once so a name containing template syntax stays verbatim.
    return translate(message.key, locale).replace(
      /\{\{([^{}]+)\}\}/g,
      (token, key) =>
        Object.prototype.hasOwnProperty.call(message.values ?? {}, key)
          ? message.values![key]
          : token,
    );
  };
  return { ...item, title: render("title")!, body: render("body") } as T;
}
export function notificationTime(
  iso: string,
  locale: Locale,
  now = Date.now(),
): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "";
  const seconds = Math.floor((now - date.getTime()) / 1000);
  if (seconds < 60 && seconds >= 0) return translate("just now", locale);
  if (seconds >= 0 && seconds < 604800) {
    const [unit, amount] =
      seconds < 3600
        ? (["minute", 60] as const)
        : seconds < 86400
          ? (["hour", 3600] as const)
          : (["day", 86400] as const);
    // Some native Hermes builds provide DateTimeFormat but not RelativeTimeFormat.
    if (typeof Intl.RelativeTimeFormat !== "function") {
      return formatDistanceStrict(date, new Date(now), {
        unit,
        addSuffix: true,
        roundingMethod: "floor",
        locale: { en: enUS, es, ru }[locale],
      });
    }
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
      -Math.floor(seconds / amount),
      unit,
    );
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}
