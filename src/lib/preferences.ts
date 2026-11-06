import { create } from "zustand";
import { getLocales } from "expo-localization";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
export type Locale = "en" | "es" | "ru";
type Mode = "system" | "light" | "dark";
// Device display choices are independent of account/session credentials.
const key = "dation-display-preferences-v1";
const detected = getLocales()[0]?.languageCode;
const changed = new Set<"mode" | "locale">();
let writes = Promise.resolve();
const read = () => Platform.OS === "web" ? Promise.resolve(localStorage.getItem(key)) : SecureStore.getItemAsync(key);
const write = (value: string) => Platform.OS === "web"
  ? Promise.resolve(localStorage.setItem(key, value))
  : SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
function save() {
  // Finish hydration first so changing theme cannot erase the saved language.
  // Serialize writes so rapid selections persist in the same order as the UI.
  writes = writes.then(async () => {
    await preferencesReady;
    const { mode, locale } = usePreferences.getState();
    await write(JSON.stringify({ mode, locale }));
  }).catch(() => { /* A storage failure must not block changing display settings. */ });
}
export const usePreferences = create<{
  mode: Mode;
  locale: Locale;
  setMode: (mode: Mode) => void;
  setLocale: (locale: Locale) => void;
}>((set) => ({
  mode: "system",
  locale: detected === "es" || detected === "ru" ? detected : "en",
  setMode: (mode) => { changed.add("mode"); set({ mode }); save(); },
  setLocale: (locale) => { changed.add("locale"); set({ locale }); save(); },
}));
export const preferencesReady = (async () => {
  try {
    const raw = await read();
    const stored = raw ? JSON.parse(raw) : null;
    if (!stored || typeof stored !== "object") return;
    const next: Partial<{ mode: Mode; locale: Locale }> = {};
    if (!changed.has("mode") && ["system", "light", "dark"].includes(stored.mode)) next.mode = stored.mode;
    if (!changed.has("locale") && ["en", "es", "ru"].includes(stored.locale)) next.locale = stored.locale;
    usePreferences.setState(next);
  } catch { /* Invalid/unavailable storage falls back to device defaults. */ }
})();
