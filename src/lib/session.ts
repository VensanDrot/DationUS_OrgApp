import { readDeviceTrust, writeDeviceTrust } from "./trustedDeviceVault";
import { create } from "zustand";
import { hasBiometricSession, readRefreshToken, writeRefreshToken, clearSavedSession,
  enableBiometricSession, disableBiometricSession, forgetUnlockedKey, clearActiveSession, savedBiometricDevice, readBiometricCredential } from "./sessionVault";
import { Platform } from "react-native";
import { create as createClient, isAxiosError, CanceledError } from "axios";
import type {
  LoginRequest,
  LoginResponse,
  UserProfile,
} from "../types/auth.types";
import { translate } from "./i18n";
import { usePreferences } from "./preferences";
export { supportsBiometrics } from "./sessionVault";
declare module "axios" {
  interface InternalAxiosRequestConfig {
    _sessionGeneration?: number;
    _retried?: boolean;
  }
}

const configured = process.env.EXPO_PUBLIC_API_URL;
function apiUrl() {
  if (!configured) throw new Error("API address is not configured.");
  const url = new URL(configured);
  if (
    (!__DEV__ && url.protocol !== "https:") ||
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error("Invalid API address.");
  return configured.replace(/\/$/, "");
}
export const api = createClient({ timeout: 20000, withCredentials: false });
const transport = createClient({ timeout: 20000, withCredentials: false });
type NativeSession = LoginResponse & { refresh_token: string };
type State = { user: UserProfile | null; ready: boolean; token: string | null; biometrics: boolean; biometricAutoPrompt: boolean };
export const useSession = create<State>(() => ({
  user: null,
  ready: false,
  biometrics: false,
  biometricAutoPrompt: false,
  token: null,
}));
let generation = 0;
let signingOut = false;
let restorePromptPrepared = false;
let refreshFlight: Promise<void> | null = null;
let storage: Promise<unknown> = Promise.resolve();
const serial = <T>(action: () => Promise<T>): Promise<T> => {
  const result = storage.then(action, action);
  storage = result.catch(() => {});
  return result;
};
const headers = () => ({
  "Accept-Language": usePreferences.getState().locale,
  "X-Dation-Language": usePreferences.getState().locale,
});
function nativeOnly() {
  if (Platform.OS === "web")
    throw new Error("Open the installed iOS or Android app to sign in.");
}
async function save(session: NativeSession, version: number, freshSignIn = false) {
  if (
    !session.token ||
    !session.user?.id ||
    !/^[A-Za-z0-9_-]{64}$/.test(session.refresh_token)
  )
    throw new Error("Invalid session response.");
  await serial(async () => {
    if (version !== generation) return;
    try {
      await writeRefreshToken(session.refresh_token, freshSignIn, session.user.id);
    } catch {
      throw new Error(
        "Unable to securely save your sign-in on this device. Restart the app and try again. If this continues, contact support.",
      );
    }
    const biometrics = await hasBiometricSession();
    if (version === generation)
      useSession.setState({
        token: session.token,
        user: session.user,
        ready: true,
        biometrics,
        biometricAutoPrompt: false,
      });
  });
}
export async function signIn(body: LoginRequest) {
  nativeOnly();
  if (signingOut) throw new CanceledError();
  const version = ++generation;
  const trust = await serial(() => readDeviceTrust({ email: body.email }));
  if (version !== generation) throw new CanceledError();
  const { data } = await transport.post<NativeSession>(
    apiUrl() + "/auth/native/login",
    {...body, ...(trust?.email === body.email.trim().toLowerCase() ? {trusted_device_token:trust.token} : {})},
    { headers: headers() },
  );
  let trustSaved = false;
  await serial(async()=>{
    if(version===generation && body.trust_device && data.trusted_device && data.trusted_device_token) {
      try { await writeDeviceTrust(body.email,data.user.id,data.trusted_device_token); trustSaved = true; }
      catch { /* Optional trust storage must not prevent sign-in. */ }
    }
  });
  await save(data, version, true);
  if (version !== generation) throw new CanceledError();
  return { trustSaved };

}
export async function verifyRegistration(
  registration_token: string,
  code: string,
) {
  nativeOnly();
  if (signingOut) throw new CanceledError();
  const version = ++generation;
  const { data } = await transport.post<NativeSession>(
    apiUrl() + "/auth/native/verify-otp",
    { registration_token, code },
    { headers: headers() },
  );
  await save(data, version, true);
}
export async function refreshSession(biometricPrompt = false) {
  nativeOnly();
  if (signingOut) throw new CanceledError();
  if (refreshFlight) return refreshFlight;
  const version = generation;
  const flight = (async () => {
    const secret = await serial(async () => {
      if (version !== generation) return null;
      if (await hasBiometricSession() && !useSession.getState().user && !biometricPrompt)
        throw new Error("Biometric sign-in was not completed. Try again or sign in with your password.");
      return readRefreshToken(biometricPrompt);
    });
    if (!secret || version !== generation) return;
    try {
      const { data } = await transport.post<NativeSession>(
        apiUrl() + "/auth/native/refresh",
        { refresh_token: secret },
        { headers: headers() },
      );
      await save(data, version);
    } catch (error) {
      if (
        isAxiosError(error) &&
        error.response?.status === 401 &&
        version === generation
      ) {
        const clearedVersion = ++generation;
        await serial(clearActiveSession);
        const biometrics = await serial(hasBiometricSession);
        if (clearedVersion === generation) useSession.setState({ token: null, user: null, biometrics, ready: true, biometricAutoPrompt: biometrics });
      }
      throw error;
    }
  })().finally(() => {
    if (refreshFlight === flight) refreshFlight = null;
    if (version === generation) useSession.setState({ ready: true });
  });
  refreshFlight = flight;
  return flight;
}
export async function restoreSession() {
  if (Platform.OS === "web") {
    useSession.setState({ ready: true });
    return;
  }
  const version = generation;
  const biometric = await serial(hasBiometricSession);
  if (version !== generation) return;
  useSession.setState({ biometrics: biometric });
  if (biometric && !useSession.getState().user) {
    forgetUnlockedKey();
    const biometricAutoPrompt = !restorePromptPrepared;
    restorePromptPrepared = true;
    useSession.setState({ ready: true, ...(biometricAutoPrompt ? {biometricAutoPrompt: true} : {}) });
    return;
  }
  try {
    await refreshSession();
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 401) throw error;
    useSession.setState({ ready: true });
  }
}
/** Explicit recovery escape hatch. Removes this device's saved sign-in offline;
 * normal signOut still requires server revocation. Late refreshes cannot restore it. */
export async function discardRestoredSession() {
  if (signingOut) throw new CanceledError();
  const version = ++generation;
  refreshFlight = null;
  await serial(clearSavedSession);
  if (version === generation)
    useSession.setState({ token: null, user: null, ready: true, biometrics: false, biometricAutoPrompt: false });
}
/** One automatic attempt per restoration/expired-session event, shared across route remounts. */
export function takeAutomaticBiometricSignIn() {
  const state = useSession.getState();
  if (Platform.OS === "web" || signingOut || !state.ready || state.user || !state.biometrics || !state.biometricAutoPrompt) return false;
  useSession.setState({biometricAutoPrompt: false});
  return true;
}
export async function unlockWithBiometrics() {
  nativeOnly();
  if (signingOut) throw new CanceledError();
  if (!useSession.getState().biometrics || useSession.getState().user) return;
  useSession.setState({biometricAutoPrompt: false});
  if (refreshFlight) return refreshFlight;
  const version = generation;
  const flight = (async () => {
    try {
      const credential = await serial(readBiometricCredential);
      if (version !== generation) return;
      if (!credential) {
        // Older installations have a protected refresh token, not a trusted device.
        const secret = await serial(() => readRefreshToken(true));
        if (!secret || version !== generation) throw new CanceledError();
        const { data } = await transport.post<NativeSession>(apiUrl() + "/auth/native/refresh", {refresh_token: secret}, {headers: headers()});
        await save(data, version);
        return;
      }
      const { data } = await transport.post<NativeSession>(apiUrl() + "/auth/native/biometrics/login", { device_token: credential }, { headers: headers() });
      await save(data, version);
    } catch (error) {
      if (version === generation && !useSession.getState().user) forgetUnlockedKey();
      if (isAxiosError(error) && error.response?.status === 401 && version === generation) {
        const clearedVersion = ++generation;
        await serial(clearSavedSession);
        if (clearedVersion === generation) useSession.setState({user: null, token: null, biometrics: false, ready: true, biometricAutoPrompt: false});
        throw new Error("Your biometric sign-in has expired or was disabled. Sign in with your password.");
      }
      throw error;
    }
  })().finally(() => { if (refreshFlight === flight) refreshFlight = null; });
  refreshFlight = flight;
  return flight;
}
export async function setBiometricSignIn(enabled: boolean) {
  nativeOnly();
  const version = generation;
  const actor = useSession.getState().user?.id;
  const current = () => !signingOut && version === generation && Boolean(actor) && useSession.getState().user?.id === actor;
  if (!current()) throw new CanceledError();
  await serial(async () => {
    if (!current()) throw new CanceledError();
    try {
      const token = useSession.getState().token;
      const options = { headers: { ...headers(), Authorization: `Bearer ${token}` } };
      if (enabled) await enableBiometricSession(actor!, async (device_token) => {
        const { data } = await transport.post(apiUrl() + "/auth/native/biometrics/enroll", { device_token }, options);
        return data;
      }, current);
      else {
        const device = await savedBiometricDevice();
        if (device?.deviceId) await transport.post(apiUrl() + "/auth/native/biometrics/revoke", {device_id: device.deviceId}, options);
        if (!current()) throw new CanceledError();
        await disableBiometricSession();
      }
    } finally {
      const biometrics = await hasBiometricSession();
      if (current()) useSession.setState({ biometrics });
    }
  });
}
export async function signOut() {
  if (signingOut) return;
  signingOut = true;
  try {
    await refreshFlight?.catch(() => {});
    const secret = await serial(() => readRefreshToken());
    if (secret)
      await transport.post(
        apiUrl() + "/auth/native/logout",
        { refresh_token: secret },
        { headers: headers() },
      );
    ++generation;
    restorePromptPrepared = true;
    await serial(clearActiveSession);
    useSession.setState({ token: null, user: null, ready: true, biometrics: await serial(hasBiometricSession), biometricAutoPrompt: false });
  } finally {
    signingOut = false;
  }
}
api.interceptors.request.use((config) => {
  if (
    signingOut ||
    (config._sessionGeneration !== undefined &&
      config._sessionGeneration !== generation)
  )
    throw new CanceledError();
  config._sessionGeneration = generation;
  config.baseURL = apiUrl();
  if (!config.url?.startsWith("/") || config.url.startsWith("//"))
    throw new Error("Invalid API path.");
  Object.assign(config.headers, headers());
  const token = useSession.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => {
    if (response.config._sessionGeneration !== generation)
      throw new CanceledError();
    return response;
  },
  async (error) => {
    const config = error.config;
    if (signingOut || (config && config._sessionGeneration !== generation))
      throw new CanceledError();
    if (
      error.response?.status === 401 &&
      config &&
      !config._retried &&
      useSession.getState().user
    ) {
      config._retried = true;
      const failedToken = config.headers?.Authorization;
      if (failedToken === `Bearer ${useSession.getState().token}`)
        await refreshSession();
      if (useSession.getState().token) return api.request(config);
    }
    if (
      error.response?.status === 428 &&
      error.response?.data?.code === "LEGAL_ACCEPTANCE_REQUIRED"
    ) {
      const user = useSession.getState().user;
      if (user?.legal)
        useSession.setState({
          user: {
            ...user,
            legal: { ...user.legal, acceptance_required: true },
          },
        });
    }
    return Promise.reject(error);
  },
);
export function errorText(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const data = error.response?.data;
    if (error.response?.status === 403 && (!data?.error || /permission/i.test(data.error))) return translate("Access is restricted. Ask an organization administrator to review your role permissions and assigned branches.");
    if (typeof data?.issues?.[0]?.message === "string")
      return data.issues[0].message;
    return typeof data?.error === "string" ? data.error : fallback;
  }
  return error instanceof Error ? translate(error.message) : fallback;
}
