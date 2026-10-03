import en from "../locales/en.json";
import es from "../locales/es.json";
import ru from "../locales/ru.json";
import { usePreferences } from "./preferences";
const dictionaries: Record<string, Record<string, string>> = { en, es, ru };
export function useT() {
  const locale = usePreferences((s) => s.locale);
  return (key: string) => dictionaries[locale][key] ?? key;
}
