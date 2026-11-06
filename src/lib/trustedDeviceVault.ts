import * as SecureStore from "expo-secure-store";
import { File, Paths } from "expo-file-system";
const key = "dation.staff.trust.v1";
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
type Trust = { email: string; userId: string; token: string };
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work, work);
  queue = result.catch(() => undefined);
  return result;
}
async function read(): Promise<Trust[]> {
  const marker = new File(Paths.document, "device-trust-installation");
  if (!marker.exists) {
    await SecureStore.deleteItemAsync(key);
    return [];
  }
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) return [];
  let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch { return []; } // A successful new OTP grant can replace malformed data.
  // SecureStore read failures intentionally propagate: do not overwrite unreadable storage.
  const items: unknown[] = Array.isArray(parsed) ? parsed : [parsed]; // Migrate the previous single-account value lazily.
  return items.filter((item): item is Trust => {
    if (!item || typeof item !== "object") return false;
    const value = item as Partial<Trust>;
    return typeof value.email === "string" && typeof value.userId === "string" && typeof value.token === "string" && /^[A-Za-z0-9_-]{43}$/.test(value.token);
  });
}
export function readDeviceTrust(account: { email: string } | { userId: string }): Promise<Trust | null> {
  return serial(async () => {
    try {
      const items = await read();
      return items.find(item => "email" in account ? item.email === account.email.trim().toLowerCase() : item.userId === account.userId) ?? null;
    } catch { return null; }
  });
}
export function writeDeviceTrust(email: string, userId: string, token: string) {
  return serial(async () => {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error("Invalid trusted-device token");
    const marker = new File(Paths.document, "device-trust-installation");
    if (!marker.exists) {
      await SecureStore.deleteItemAsync(key);
      marker.create();
    }
    const normalized = email.trim().toLowerCase();
    const items = (await read()).filter(item => item.userId !== userId && item.email !== normalized);
    // Bound the local vault; server expiry/revocation remains authoritative.
    await SecureStore.setItemAsync(key, JSON.stringify([...items.slice(-9), { email: normalized, userId, token }]), options);
  });
}
export function clearDeviceTrust(userId: string) {
  return serial(async () => {
    const items = (await read()).filter(item => item.userId !== userId);
    if (items.length) await SecureStore.setItemAsync(key, JSON.stringify(items), options);
    else await SecureStore.deleteItemAsync(key);
  });
}
