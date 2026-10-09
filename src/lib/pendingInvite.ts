import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
const key = "dation.pending-staff-invite";
export const validInviteToken = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{20,256}$/.test(v);
export const usePendingInvite = create<{ token: string | null }>(() => ({
  token: null,
}));
export async function restorePendingInvite() {
  if (Platform.OS === "web") return;
  const token = await SecureStore.getItemAsync(key);
  usePendingInvite.setState({ token: validInviteToken(token) ? token : null });
}
export async function rememberInvite(token: string | null) {
  if (token !== null && !validInviteToken(token))
    throw new Error("Invitation unavailable");
  if (Platform.OS !== "web") {
    if (token)
      await SecureStore.setItemAsync(key, token, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    else await SecureStore.deleteItemAsync(key);
  }
  usePendingInvite.setState({ token });
}
