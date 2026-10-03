import { create } from "zustand";
import { getLocales } from "expo-localization";
export type Locale = "en" | "es" | "ru";
const detected = getLocales()[0]?.languageCode;
export const usePreferences = create<{
  mode: "system" | "light" | "dark";
  locale: Locale;
  setMode: (mode: "system" | "light" | "dark") => void;
  setLocale: (locale: Locale) => void;
}>((set) => ({
  mode: "system",
  locale: detected === "es" || detected === "ru" ? detected : "en",
  setMode: (mode) => set({ mode }),
  setLocale: (locale) => set({ locale }),
}));
