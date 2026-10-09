import { useCallback } from "react";
import en from "../locales/en.json";
import es from "../locales/es.json";
import ru from "../locales/ru.json";
import { usePreferences, type Locale } from "./preferences";
const dictionaries: Record<string, Record<string, string>> = { en, es, ru };
export type { Locale };
export const translate = (
  key: string,
  locale: Locale = usePreferences.getState().locale,
) => dictionaries[locale][key] ?? key;
export function interpolate(
  text: string,
  values?: Record<string, string | number>,
) {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    values?.[key] === undefined ? match : String(values[key]),
  );
}
export function useT() {
  const locale = usePreferences((s) => s.locale);
  return useCallback(
    (key: string, values?: Record<string, string | number>) =>
      interpolate(dictionaries[locale][key] ?? key, values),
    [locale],
  );
}
