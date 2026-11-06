import { create } from "zustand";
import { Platform } from "react-native";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { api, useSession, errorText } from "./session";
import { usePreferences } from "./preferences";
const key = "dation.staff.push.v1";
type Choice = { user_id: string; token: string | null; desired: boolean; booking_alerts?: boolean };
export const usePush = create<{
  bookingAlerts: boolean;
  enabled: boolean;
  pending: boolean;
  error: string;
  hasToken: boolean;
}>(() => ({ bookingAlerts: true, enabled: false, pending: false, error: "", hasToken: false }));
let flight: Promise<void> | null = null;
export const pushProjectId = () =>
  Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
export const pushConfigured = () =>
  Platform.OS !== "web" &&
  typeof pushProjectId() === "string" &&
  /^[a-f0-9-]{36}$/i.test(pushProjectId());
// Lazy loading preserves the existing app until its native binary is rebuilt.
export const nativeNotifications = () => import("expo-notifications");
async function choice(): Promise<Choice | null> {
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return typeof value.user_id === "string" &&
      typeof value.desired === "boolean" &&
      (value.token === null || typeof value.token === "string")
      ? value
      : null;
  } catch {
    return null;
  }
}
async function save(value: Choice) {
  await SecureStore.setItemAsync(key, JSON.stringify(value), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}
export function configurePush(
  interactive = false,
  disable = false,
  bookingAlerts?: boolean,
): Promise<void> {
  if (flight) return flight;
  const userId = useSession.getState().user?.id;
  if (!userId || Platform.OS === "web") return Promise.resolve();
  const current = () => useSession.getState().user?.id === userId;
  usePush.setState({ pending: true, error: "" });
  flight = (async () => {
    const stored = await choice();
    if (!current()) return;
    const local = stored?.user_id === userId ? stored : null;
    const desiredBookingAlerts = bookingAlerts ?? local?.booking_alerts ?? true;
    usePush.setState({ hasToken: !!local?.token, bookingAlerts: local?.booking_alerts ?? true });
    if (disable) {
      if (local?.token)
        await api.post("/notifications/push/unregister", {
          token: local.token,
        });
      if (!current()) return;
      await save({ user_id: userId, token: null, desired: false });
      if (current()) usePush.setState({ enabled: false, hasToken: false });
      return;
    }
    if (!interactive && !local?.desired) {
      usePush.setState({ enabled: false });
      return;
    }
    if (!pushConfigured())
      throw new Error("Phone notifications are not configured yet.");
    const { data: config } = await api.get<{
      enabled: boolean;
      project_id: string | null;
    }>("/notifications/push/config");
    if (!current()) return;
    if (!config.enabled || config.project_id !== pushProjectId())
      throw new Error("Phone notifications are not configured yet.");
    const notifications = await nativeNotifications();
    if (Platform.OS === "android")
      await notifications.setNotificationChannelAsync("dation-updates", {
        name: "Dation",
        importance: notifications.AndroidImportance.DEFAULT,
      });
    let permission = await notifications.getPermissionsAsync();
    if (interactive && !permission.granted && permission.canAskAgain)
      permission = await notifications.requestPermissionsAsync();
    if (!current()) return;
    if (!permission.granted) {
      if (local?.token)
        await api.post("/notifications/push/unregister", {
          token: local.token,
        });
      if (!current()) return;
      await save({ user_id: userId, token: null, desired: false });
      usePush.setState({ enabled: false, hasToken: false });
      if (interactive)
        throw new Error(
          "Allow notifications in your device settings, then try again.",
        );
      return;
    }
    const token = (
      await notifications.getExpoPushTokenAsync({ projectId: pushProjectId() })
    ).data;
    if (!current()) return;
    // Persist intent before sending so an uncertain response remains retryable.
    await save({ user_id: userId, token, desired: true, booking_alerts: desiredBookingAlerts });
    if (!current()) return;
    usePush.setState({ hasToken: true });
    await api.post("/notifications/push/register", {
      token,
      project_id: pushProjectId(),
      platform: Platform.OS,
      locale: usePreferences.getState().locale,
      booking_alerts: desiredBookingAlerts,
    });
    if (!current()) return;
    if (local?.token && local.token !== token)
      await api.post("/notifications/push/unregister", { token: local.token });
    if (current()) usePush.setState({ enabled: true, bookingAlerts: desiredBookingAlerts });
  })()
    .catch((error) => {
      if (current())
        usePush.setState({
          error: errorText(error, "Unable to update phone notifications."),
        });
      throw error;
    })
    .finally(() => {
      flight = null;
      usePush.setState({ pending: false });
    });
  return flight;
}
