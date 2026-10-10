import * as SecureStore from "expo-secure-store";

const thirtyDays = 30 * 24 * 60 * 60 * 1000;
const key = (userId: string) => {
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(userId)) throw new Error("Invalid account identifier.");
  return `dation.biometric-offer.v1.${userId}`;
};
// This is only a prompt preference, never authentication or biometric consent.
export async function isBiometricOfferSnoozed(userId: string, now = Date.now()) {
  try {
    const stored = await SecureStore.getItemAsync(key(userId));
    if (!stored) return false;
    const until = Number(stored);
    return Number.isSafeInteger(until) && until > now && until <= now + thirtyDays;
  } catch { return false; } // A preference read failure must not block login.
}
export async function snoozeBiometricOffer(userId: string, now = Date.now()) {
  await SecureStore.setItemAsync(key(userId), String(now + thirtyDays), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}
export async function clearBiometricOfferSnooze(userId: string) {
  await SecureStore.deleteItemAsync(key(userId));
}
