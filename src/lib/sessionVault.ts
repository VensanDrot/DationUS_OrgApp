import * as SecureStore from "expo-secure-store";
import { AESEncryptionKey, AESSealedData, aesEncryptAsync, aesDecryptAsync, getRandomBytesAsync } from "expo-crypto";
import { Platform } from "react-native";
import { translate } from "./i18n";

const sessionKey = "dation.staff.refresh.v1";
const biometricKey = "dation.staff.biometric-key.v1";
const deviceKey = "dation.staff.biometric-device.v1";
const prefix = "biometric:v1:";
const deviceOnly = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const protectedOptions = () => ({
  keychainService: "dation.staff.biometric.v1",
  keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
  requireAuthentication: true,
  authenticationPrompt: translate("Unlock your Dation account"),
});
const unlockError = () => new Error("Biometric sign-in was not completed. Try again or sign in with your password.");
type Device = { userId: string; sealed: string; deviceId?: string; expiresAt?: string };
export type DeviceRegistration = { device_id: string; user_id: string; expires_at: string };
let activeRefresh: string | null = null;
let unlockedKey: AESEncryptionKey | null = null;

export function supportsBiometrics() {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return false;
  try { return SecureStore.canUseBiometricAuthentication(); } catch { return false; }
}
export function forgetUnlockedKey() { unlockedKey = null; }
export async function savedBiometricDevice(): Promise<Device | null> {
  const raw = await SecureStore.getItemAsync(deviceKey);
  if (!raw) return null;
  const device = JSON.parse(raw) as Device;
  if (typeof device.userId !== "string" || typeof device.sealed !== "string" || !device.sealed.startsWith(prefix)) throw unlockError();
  return device;
}
export async function hasBiometricSession() {
  const device = await savedBiometricDevice();
  if (device) return Boolean(device.deviceId);
  // Migration path for the earlier refresh-token-only implementation.
  return Boolean((await SecureStore.getItemAsync(sessionKey))?.startsWith(prefix));
}

function validate(secret: string) {
  if (!/^[A-Za-z0-9_-]{64}$/.test(secret)) throw unlockError();
  return secret;
}
async function encrypt(secret: string, key: AESEncryptionKey) {
  // Native AES-GCM generates a fresh random nonce for every token rotation.
  const sealed = await aesEncryptAsync(Uint8Array.from(validate(secret), c => c.charCodeAt(0)), key);
  return prefix + await sealed.combined("base64");
}
/** All vault operations run inside session.ts's storage queue. Never store a
 * second, unprotected copy of a biometric session's refresh token. */
async function decrypt(stored: string, prompt: boolean) {
  try {
    if (prompt) {
      unlockedKey = null;
      if (!supportsBiometrics()) throw unlockError();
      const encoded = await SecureStore.getItemAsync(biometricKey, protectedOptions());
      if (!encoded) throw unlockError();
      unlockedKey = await AESEncryptionKey.import(encoded, "hex");
    }
    if (!unlockedKey) throw unlockError();
    const bytes = await aesDecryptAsync(AESSealedData.fromCombined(stored.slice(prefix.length)), unlockedKey);
    return validate(String.fromCharCode(...bytes));
  } catch {
    unlockedKey = null;
    throw unlockError();
  }
}
export async function readRefreshToken(prompt = false) {
  if (activeRefresh && !prompt) return activeRefresh;
  const stored = await SecureStore.getItemAsync(sessionKey);
  if (!stored) return null;
  const secret = stored.startsWith(prefix) ? await decrypt(stored, prompt) : validate(stored);
  activeRefresh = secret;
  return secret;
}
export async function readBiometricCredential() {
  const device = await savedBiometricDevice();
  if (!device?.deviceId) return null;
  return decrypt(device.sealed, true);
}
export async function writeRefreshToken(secret: string, freshSignIn = false, userId?: string) {
  validate(secret);
  let device = await savedBiometricDevice();
  if (freshSignIn && device && (device.userId !== userId || !device.deviceId || !device.expiresAt || Date.parse(device.expiresAt) <= Date.now())) {
    await clearSavedSession();
    device = null;
  }
  if (freshSignIn && device) {
    // A password login does not require another biometric prompt. Keep its
    // active refresh token only in memory; the separate device credential is
    // still protected and will establish a NEW session after the next restart.
    await SecureStore.deleteItemAsync(sessionKey);
    unlockedKey = null;
    activeRefresh = secret;
    return;
  }
  if (device?.deviceId && !unlockedKey) {
    await SecureStore.deleteItemAsync(sessionKey);
    activeRefresh = secret;
    return;
  }
  const protectedSession = Boolean(device?.deviceId) || (!freshSignIn && await hasBiometricSession());
  if (protectedSession && !unlockedKey) throw unlockError();
  await SecureStore.setItemAsync(sessionKey, protectedSession ? await encrypt(secret, unlockedKey!) : secret, deviceOnly);
  activeRefresh = secret;
  if (freshSignIn) {
    unlockedKey = null;
    await SecureStore.deleteItemAsync(biometricKey, protectedOptions());
  }
}
export async function enableBiometricSession(
  userId: string,
  register: (secret: string) => Promise<DeviceRegistration>,
  stillCurrent: () => boolean,
) {
  if (!supportsBiometrics()) throw new Error("Set up Face ID or fingerprint in your device settings first.");
  let device = await savedBiometricDevice();
  if (device?.deviceId && device.userId === userId) return;
  const refresh = await readRefreshToken();
  if (!refresh || !stillCurrent()) throw unlockError();
  let secret: string;
  if (device?.userId === userId) {
    // Retry a registration whose response was lost, using the same credential.
    secret = await decrypt(device.sealed, true);
  } else {
    const generated = await AESEncryptionKey.generate();
    const encoded = await generated.encoded("hex");
    await SecureStore.deleteItemAsync(biometricKey, protectedOptions());
    try {
      await SecureStore.setItemAsync(biometricKey, encoded, protectedOptions());
      const confirmed = await SecureStore.getItemAsync(biometricKey, protectedOptions());
      if (confirmed !== encoded || !stillCurrent()) throw unlockError();
    } catch { throw unlockError(); }
    unlockedKey = generated;
    const bytes = await getRandomBytesAsync(32);
    secret = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    device = { userId, sealed: await encrypt(secret, generated) };
    if (!stillCurrent()) throw unlockError();
    await SecureStore.setItemAsync(deviceKey, JSON.stringify(device), deviceOnly);
  }
  if (!stillCurrent()) throw unlockError();
  const registered = await register(secret);
  if (registered.user_id !== userId || !/^[0-9a-f-]{36}$/i.test(registered.device_id) || !Number.isFinite(Date.parse(registered.expires_at))) throw unlockError();
  if (!stillCurrent()) throw unlockError();
  await SecureStore.setItemAsync(sessionKey, await encrypt(refresh, unlockedKey!), deviceOnly);
  await SecureStore.setItemAsync(deviceKey, JSON.stringify({ ...device, deviceId: registered.device_id, expiresAt: registered.expires_at }), deviceOnly);
}
export async function disableBiometricSession() {
  const secret = await readRefreshToken();
  if (!secret) throw unlockError();
  await clearSavedSession();
  await writeRefreshToken(secret, true);
}
export async function clearActiveSession() {
  activeRefresh = null;
  unlockedKey = null;
  await SecureStore.deleteItemAsync(sessionKey);
  // A pending enrollment is not a completed opt-in.
  if (!(await savedBiometricDevice())?.deviceId) {
    await SecureStore.deleteItemAsync(deviceKey);
    await SecureStore.deleteItemAsync(biometricKey, protectedOptions());
  }
}
export async function clearSavedSession() {
  activeRefresh = null;
  unlockedKey = null;
  await SecureStore.deleteItemAsync(sessionKey);
  await SecureStore.deleteItemAsync(deviceKey);
  await SecureStore.deleteItemAsync(biometricKey, protectedOptions());
}
