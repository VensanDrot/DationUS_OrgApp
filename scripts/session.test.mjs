import { Buffer } from "node:buffer";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
// Native AES API adapter backed by real AES-GCM in these tests. Device prompt
// behavior still requires physical iOS/Android acceptance testing.
const cryptoAdapter = {
  getRandomBytesAsync: async n => randomBytes(n),
  AESEncryptionKey: {
    generate: async () => ({ bytes: randomBytes(32), async encoded() { return this.bytes.toString("hex"); } }),
    import: async (encoded) => ({ bytes: Buffer.from(encoded, "hex") }),
  },
  AESSealedData: { fromCombined: (value) => Buffer.from(value, "base64") },
  aesEncryptAsync: async (value, key) => {
    const nonce = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key.bytes, nonce);
    const sealed = Buffer.concat([nonce, cipher.update(value), cipher.final(), cipher.getAuthTag()]);
    return { combined: async () => sealed.toString("base64") };
  },
  aesDecryptAsync: async (sealed, key) => {
    const cipher = createDecipheriv("aes-256-gcm", key.bytes, sealed.subarray(0, 12));
    cipher.setAuthTag(sealed.subarray(-16));
    return Buffer.concat([cipher.update(sealed.subarray(12, -16)), cipher.final()]);
  },
};
function fixture(secrets = new Map()) {
  let state;
  const calls = [];
  const clients = [];
  let respond = async () => {};
  let enrollResponse;
  class CanceledError extends Error {}
  const deps = {
    zustand: {
      create: (initializer) => {
        state = initializer();
        return {
          getState: () => state,
          setState: (patch) => {
            state = { ...state, ...patch };
          },
        };
      },
    },
    "expo-secure-store": {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: "device",
      WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: "passcode",
      canUseBiometricAuthentication: () => true,
      getItemAsync: async (k) => secrets.get(k) || null,
      setItemAsync: async (k, v) => secrets.set(k, v),
      deleteItemAsync: async (k) => secrets.delete(k),
    },
    "expo-file-system": { Paths: {document: "document"}, File: class {
      get exists() {return secrets.has("installation-marker");}
      create() {secrets.set("installation-marker", "1");}
    } },
    "expo-crypto": cryptoAdapter,
    "./i18n": { translate: (s) => s },
    "react-native": { Platform: { OS: "ios" } },
    "./preferences": { usePreferences: { getState: () => ({ locale: "en" }) } },
    axios: {
      CanceledError,
      isAxiosError: (e) => e?.isAxiosError === true,
      create: () => {
        const client = {
          interceptors: {
            request: { use: (f) => (client.requestHook = f) },
            response: {
              use: (ok, bad) => {
                client.ok = ok;
                client.bad = bad;
              },
            },
          },
          post: async (url, body) => {
            calls.push({ url, body });
            if (url.endsWith("/biometrics/enroll") && enrollResponse) return enrollResponse(body);
            if (url.endsWith("/biometrics/enroll")) return {data: {device_id: "11111111-1111-4111-8111-111111111111", user_id: state.user.id, expires_at: new Date(Date.now() + 90 * 86400000).toISOString()}};
            return respond(url, body);
          },
        };
        clients.push(client);
        return client;
      },
    },
  };
  function load(name) {
    const exports = {};
    const code = ts.transpileModule(
      readFileSync(new URL(`../src/lib/${name}.ts`, import.meta.url), "utf8"),
      { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
    ).outputText;
    vm.runInNewContext(code, {
      exports, require: (n) => deps[n],
      process: { env: { EXPO_PUBLIC_API_URL: "https://api.example.test/api" } },
      __DEV__: false, URL, Promise, Uint8Array,
    });
    return exports;
  }
  deps["./trustedDeviceVault"] = load("trustedDeviceVault");
  deps["./sessionVault"] = load("sessionVault");
  const exports = load("session");
  const session = (n) => ({
    token: `access-${n}`,
    user: { id: "u1" },
    refresh_token: String(n).repeat(64),
  });
  return {
    exports,
    enrollRespond: f => { enrollResponse = f; },
    vault: deps["./sessionVault"],
    trustVault: deps["./trustedDeviceVault"],
    secureStore: deps["expo-secure-store"],
    secrets,
    calls,
    clients,
    session,
    respond: (f) => {
      respond = f;
    },
    state: () => state,
  };
}
test("sign-in stores refresh securely, keeps access in memory and never saves the password", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({ email: "u@example.test", password: "secret" });
  assert.equal(f.state().token, "access-1");
  assert.deepEqual([...f.secrets.values()], ["1".repeat(64)]);
  assert.equal(
    f.calls[0].url,
    "https://api.example.test/api/auth/native/login",
  );
});
test("concurrent refresh callers share one rotation", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  let finish;
  f.respond(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const a = f.exports.refreshSession(),
    b = f.exports.refreshSession();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(f.calls.filter((c) => c.url.endsWith("/refresh")).length, 1);
  finish({ data: f.session(2) });
  await Promise.all([a, b]);
  assert.equal(f.state().token, "access-2");
});
test("logout waits for refresh and revokes the newly rotated token", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  let finish;
  f.respond((url) =>
    url.endsWith("/refresh")
      ? new Promise((resolve) => {
          finish = resolve;
        })
      : Promise.resolve({ data: {} }),
  );
  const rotation = f.exports.refreshSession();
  await new Promise((resolve) => setImmediate(resolve));
  const logout = f.exports.signOut();
  finish({ data: f.session(2) });
  await Promise.all([rotation, logout]);
  assert.equal(f.calls.at(-1).body.refresh_token, "2".repeat(64));
  assert.equal(f.state().user, null);
  assert.equal(f.secrets.size, 0);
});
test("network failure preserves recoverable session; revoked session clears it", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  f.respond(async () => {
    throw { isAxiosError: true };
  });
  await assert.rejects(f.exports.refreshSession());
  assert.equal(f.secrets.size, 1);
  f.respond(async () => {
    throw { isAxiosError: true, response: { status: 401 } };
  });
  await f.exports.restoreSession();
  assert.equal(f.state().user, null);
  assert.equal(f.secrets.size, 0);
});
test("API refuses external URLs and drops results from a previous account session", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  const client = f.clients[0];
  assert.throws(() =>
    client.requestHook({ url: "https://evil.test", headers: {} }),
  );
  const config = client.requestHook({ url: "/orgs/me", headers: {} });
  await f.exports.signOut();
  assert.throws(() => client.ok({ config, data: { secret: "old" } }));
});
test("explicit startup recovery clears this device offline without calling remote logout", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  f.respond(async () => {
    throw Error("offline");
  });
  await assert.rejects(f.exports.restoreSession());
  const count = f.calls.length;
  await f.exports.discardRestoredSession();
  assert.equal(f.calls.length, count);
  assert.equal(f.secrets.size, 0);
  assert.equal(f.state().user, null);
  assert.equal(f.state().token, null);
  assert.equal(f.state().ready, true);
});
test("late startup refresh cannot restore a discarded session or clear a newer refresh flight", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  const finishes = [];
  f.respond(() => new Promise((resolve) => finishes.push(resolve)));
  const old = f.exports.refreshSession();
  await new Promise((r) => setImmediate(r));
  await f.exports.discardRestoredSession();
  f.respond(async () => ({ data: f.session(3) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  f.respond(() => new Promise((resolve) => finishes.push(resolve)));
  const fresh = f.exports.refreshSession();
  await new Promise((r) => setImmediate(r));
  finishes[0]({ data: f.session(2) });
  await old;
  assert.equal(f.state().token, "access-3");
  const shared = f.exports.refreshSession();
  await new Promise((r) => setImmediate(r));
  assert.equal(finishes.length, 2);
  finishes[1]({ data: f.session(4) });
  await Promise.all([fresh, shared]);
  assert.equal(f.state().token, "access-4");
  assert.deepEqual([...f.secrets.values()], ["4".repeat(64)]);
});
test("failed secure-storage removal does not report recovery as complete", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  f.secrets.delete = () => {
    throw Error("storage unavailable");
  };
  await assert.rejects(
    f.exports.discardRestoredSession(),
    /storage unavailable/,
  );
  assert.equal(f.secrets.size, 1);
});

test("secure-storage failure never publishes a signed-in session or exposes a native stack trace", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  f.secrets.set = () => {
    throw Error(
      "KeyChainException at SecureStoreModule.swift:123: required entitlement missing",
    );
  };
  await assert.rejects(f.exports.signIn({email:"u@example.test",password:"secret"}), (e) => {
    assert.match(e.message, /Unable to securely save/);
    assert.doesNotMatch(e.message, /KeyChainException|swift|entitlement/);
    return true;
  });
  assert.equal(f.state().user, null);
  assert.equal(f.state().token, null);
  assert.equal(f.secrets.size, 0);
});

const sessionKey = "dation.staff.refresh.v1";
const biometricKey = "dation.staff.biometric-key.v1";
const deviceKey = "dation.staff.biometric-device.v1";
async function enabledFixture() {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  await f.exports.setBiometricSignIn(true);
  return f;
}
test("biometric opt-in confirms protected read and atomically replaces the original token", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  const reads = [], writes = [];
  const originalGet = f.secureStore.getItemAsync, originalSet = f.secureStore.setItemAsync;
  f.secureStore.getItemAsync = async (k, options) => { reads.push({k, options}); return originalGet(k); };
  f.secureStore.setItemAsync = async (k, value, options) => { writes.push({k, options}); return originalSet(k, value); };
  await f.exports.setBiometricSignIn(true);
  assert.equal(f.state().biometrics, true);
  assert.equal([...f.secrets.values()].includes("1".repeat(64)), false);
  assert.match(f.secrets.get(sessionKey), /^biometric:v1:/);
  for (const call of [...reads, ...writes].filter(c => c.k === biometricKey)) {
    assert.equal(call.options.requireAuthentication, true);
    assert.equal(call.options.keychainAccessible, "passcode");
    assert.equal(call.options.keychainService, "dation.staff.biometric.v1");
  }
  assert.equal(reads.filter(c => c.k === biometricKey).length, 1);
});
test("cold startup arms one login-screen prompt; restoration itself never prompts or calls API", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  let prompts = 0;
  const get = f.secureStore.getItemAsync;
  f.secureStore.getItemAsync = async (k, o) => { if (o?.requireAuthentication) prompts++; return get(k); };
  await f.exports.restoreSession();
  assert.equal(f.state().user, null);
  assert.equal(f.state().biometrics, true);
  assert.equal(f.state().ready, true);
  assert.equal(f.exports.takeAutomaticBiometricSignIn(), true);
  assert.equal(f.exports.takeAutomaticBiometricSignIn(), false);
  await f.exports.restoreSession();
  assert.equal(f.exports.takeAutomaticBiometricSignIn(), false);
  assert.equal(prompts, 0);
  assert.equal(f.calls.length, 0);
  await assert.rejects(f.exports.refreshSession());
  assert.equal(f.calls.length, 0);
  f.respond(async () => ({ data: f.session(2) }));
  await f.exports.unlockWithBiometrics();
  assert.equal(prompts, 1);
  assert.equal(f.state().token, "access-2");
  assert.match(f.calls[0].body.device_token, /^[0-9a-f]{64}$/);
  assert.ok(f.calls[0].url.endsWith("/biometrics/login"));
  const stored = f.secrets.get(sessionKey);
  f.respond(async () => ({ data: f.session(3) }));
  await f.exports.refreshSession();
  assert.equal(prompts, 1);
  assert.notEqual(f.secrets.get(sessionKey), stored);
  assert.equal([...f.secrets.values()].includes("3".repeat(64)), false);
});
test("cancelled, missing, or invalidated biometric key never sends a refresh or silently downgrades", async () => {
  for (const readResult of ["cancel", null, "f".repeat(64)]) {
    const first = await enabledFixture(), f = fixture(first.secrets);
    await f.exports.restoreSession();
    const get = f.secureStore.getItemAsync, original = f.secrets.get(sessionKey);
    f.secureStore.getItemAsync = async (k) => {
      if (k !== biometricKey) return get(k);
      if (readResult === "cancel") throw Error("native auth cancelled");
      return readResult;
    };
    await assert.rejects(f.exports.unlockWithBiometrics(), /Biometric sign-in was not completed/);
    assert.equal(f.state().user, null);
    assert.equal(f.calls.length, 0);
    assert.equal(f.secrets.get(sessionKey), original);
  }
});
test("cancelled opt-in preserves current non-biometric sign-in", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  const get = f.secureStore.getItemAsync;
  f.secureStore.getItemAsync = async (k) => { if (k === biometricKey) throw Error("cancel"); return get(k); };
  await assert.rejects(f.exports.setBiometricSignIn(true));
  assert.equal(f.state().biometrics, false);
  assert.equal(f.secrets.get(sessionKey), "1".repeat(64));
  assert.equal(f.state().token, "access-1");
});
test("disabling returns to ordinary secure storage and removes the biometric key", async () => {
  const f = await enabledFixture();
  await f.exports.setBiometricSignIn(false);
  assert.equal(f.state().biometrics, false);
  assert.equal(f.secrets.get(sessionKey), "1".repeat(64));
  assert.equal(f.secrets.has(biometricKey), false);
});
test("password fallback can replace an inaccessible biometric session without inheriting opt-in", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  await f.exports.restoreSession();
  f.secureStore.canUseBiometricAuthentication = () => false;
  await assert.rejects(f.exports.unlockWithBiometrics());
  f.respond(async () => ({ data: { ...f.session(2), user: {id: "another-account"} } }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  assert.equal(f.state().user.id, "another-account");
  assert.equal(f.state().biometrics, false);
  assert.equal(f.secrets.has(biometricKey), false);
  assert.equal(f.secrets.get(sessionKey), "2".repeat(64));
});
test("server revocation removes encrypted token and biometric key", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  await f.exports.restoreSession();
  f.respond(async () => { throw {isAxiosError: true, response: {status: 401}}; });
  await assert.rejects(f.exports.unlockWithBiometrics(), /expired/);
  assert.equal(f.state().user, null);
  assert.equal(f.state().biometrics, false);
  assert.equal(f.secrets.size, 0);
});
test("offline biometric retry requires a new prompt and preserves encrypted session", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  await f.exports.restoreSession();
  let prompts = 0;
  const get = f.secureStore.getItemAsync;
  f.secureStore.getItemAsync = async (k, o) => { if (o?.requireAuthentication) prompts++; return get(k); };
  f.respond(async () => { throw Error("offline"); });
  await assert.rejects(f.exports.unlockWithBiometrics());
  assert.equal(f.state().user, null);
  f.respond(async () => ({ data: f.session(2) }));
  await f.exports.unlockWithBiometrics();
  assert.equal(prompts, 2);
  assert.equal(f.state().token, "access-2");
});
test("logout preserves biometric device but offline forget removes it", async () => {
  const f = await enabledFixture();
  const grant = f.secrets.get(deviceKey);
  await f.exports.signOut();
  assert.equal(f.secrets.has(sessionKey), false);
  assert.equal(f.secrets.get(deviceKey), grant);
  assert.equal(f.state().biometrics, true);
  assert.equal(f.state().user, null);
  const next = fixture(f.secrets);
  await next.exports.restoreSession();
  next.respond(async () => ({data: next.session(3)}));
  await next.exports.unlockWithBiometrics();
  assert.equal(next.state().token, "access-3");
  assert.ok(next.calls[0].url.endsWith("/biometrics/login"));
  await next.exports.discardRestoredSession();
  assert.equal(next.secrets.size, 0);
  assert.equal(next.state().biometrics, false);
});
test("late biometric confirmation cannot enable a discarded session", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  let confirm;
  const get = f.secureStore.getItemAsync;
  f.secureStore.getItemAsync = async (k) => k === biometricKey
    ? new Promise(resolve => { confirm = () => resolve(f.secrets.get(k)); }) : get(k);
  const enable = f.exports.setBiometricSignIn(true);
  await new Promise(resolve => setImmediate(resolve));
  const discard = f.exports.discardRestoredSession();
  confirm();
  await assert.rejects(enable);
  await discard;
  assert.equal(f.secrets.size, 0);
  assert.equal(f.state().user, null);
});

test("concurrent biometric logins share one system prompt and one token rotation", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  await f.exports.restoreSession();
  let promptCount = 0, confirm;
  const get = f.secureStore.getItemAsync;
  f.secureStore.getItemAsync = async (k, options) => {
    if (options?.requireAuthentication) { promptCount++; await new Promise(resolve => { confirm = resolve; }); }
    return get(k);
  };
  f.respond(async () => ({ data: f.session(2) }));
  const a = f.exports.unlockWithBiometrics(), b = f.exports.unlockWithBiometrics();
  await new Promise(resolve => setImmediate(resolve));
  confirm();
  await Promise.all([a,b]);
  assert.equal(promptCount, 1);
  assert.equal(f.calls.length, 1);
});
test("a damaged ciphertext fails closed before contacting the backend", async () => {
  const first = await enabledFixture();
  const device = JSON.parse(first.secrets.get(deviceKey));
  const stored = device.sealed;
  const payload = Buffer.from(stored.slice("biometric:v1:".length), "base64");
  payload[25] ^= 1;
  first.secrets.set(deviceKey, JSON.stringify({...device, sealed: "biometric:v1:" + payload.toString("base64")}));
  const f = fixture(first.secrets);
  await f.exports.restoreSession();
  f.respond(async () => ({ data: f.session(2) }));
  await assert.rejects(f.exports.unlockWithBiometrics());
  assert.equal(f.calls.length, 0);
  assert.equal(f.state().user, null);
});
test("a refresh already in flight during opt-in persists the rotated token encrypted", async () => {
  const f = fixture();
  f.respond(async () => ({ data: f.session(1) }));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  let finish;
  f.respond(() => new Promise(resolve => { finish = resolve; }));
  const refreshing = f.exports.refreshSession();
  await new Promise(resolve => setImmediate(resolve));
  await f.exports.setBiometricSignIn(true);
  finish({data: f.session(2)});
  await refreshing;
  assert.equal(f.state().biometrics, true);
  assert.match(f.secrets.get(sessionKey), /^biometric:v1:/);
  const next = fixture(f.secrets);
  await next.exports.restoreSession();
  next.respond(async () => ({data: next.session(3)}));
  await next.exports.unlockWithBiometrics();
  assert.match(next.calls[0].body.device_token, /^[0-9a-f]{64}$/);
});
test("failed opt-in storage replacement never reports biometrics enabled", async () => {
  const f = fixture();
  f.respond(async () => ({data: f.session(1)}));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  const set = f.secureStore.setItemAsync;
  f.secureStore.setItemAsync = async (k, v) => { if (k === sessionKey) throw Error("disk failure"); return set(k, v); };
  await assert.rejects(f.exports.setBiometricSignIn(true));
  assert.equal(f.state().biometrics, false);
  assert.equal(f.secrets.get(sessionKey), "1".repeat(64));
});

test("expired active session preserves device login and clears active refresh", async () => {
  const f = await enabledFixture();
  f.respond(async () => { throw {isAxiosError: true, response: {status: 401}}; });
  await assert.rejects(f.exports.refreshSession());
  assert.equal(f.state().user, null);
  assert.equal(f.state().biometrics, true);
  assert.equal(f.secrets.has(sessionKey), false);
  f.respond(async () => ({data: f.session(2)}));
  await f.exports.unlockWithBiometrics();
  assert.equal(f.state().token, "access-2");
});
test("password fallback for same account preserves device without unprotected refresh copy", async () => {
  const first = await enabledFixture(), f = fixture(first.secrets);
  const device = f.secrets.get(deviceKey);
  await f.exports.restoreSession();
  f.respond(async () => ({data: f.session(2)}));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  assert.equal(f.state().biometrics, true);
  assert.equal(f.secrets.get(deviceKey), device);
  assert.equal(f.secrets.has(sessionKey), false);
  f.respond(async () => ({data: f.session(3)}));
  await f.exports.refreshSession();
  assert.equal(f.calls.at(-1).body.refresh_token, "2".repeat(64));
  assert.equal(f.secrets.has(sessionKey), false);
  await f.exports.setBiometricSignIn(false);
  assert.ok(f.calls.at(-1).url.endsWith("/biometrics/revoke"));
  assert.equal(f.secrets.get(sessionKey), "3".repeat(64));
  assert.equal(f.secrets.has(deviceKey), false);
});
test("failed remote disable preserves biometric credential", async () => {
  const f = await enabledFixture();
  f.respond(async () => { throw Error("offline"); });
  await assert.rejects(f.exports.setBiometricSignIn(false));
  assert.equal(f.state().biometrics, true);
  assert.equal(f.secrets.has(deviceKey), true);
});

test("uncertain enrollment retries the same protected device credential", async () => {
  const f = fixture(); f.respond(async()=>({data:f.session(1)}));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  let attempted;
  f.enrollRespond(async body=>{attempted=body.device_token; throw Error("lost response");});
  await assert.rejects(f.exports.setBiometricSignIn(true));
  assert.equal(f.state().biometrics,false);
  assert.equal(f.secrets.get(sessionKey),"1".repeat(64));
  f.enrollRespond(async body=>{
    assert.equal(body.device_token,attempted);
    return {data:{device_id:"11111111-1111-4111-8111-111111111111",user_id:"u1",expires_at:new Date(Date.now()+86400000).toISOString()}};
  });
  await f.exports.setBiometricSignIn(true);
  assert.equal(f.state().biometrics,true);
  assert.equal([...f.secrets.values()].some(value=>value.includes(attempted)),false);
});
test("late biometric rejection cannot clear a new password session", async () => {
  const first=await enabledFixture(), f=fixture(first.secrets);
  await f.exports.restoreSession();
  let reject;
  f.respond(()=>new Promise((_,r)=>{reject=r;}));
  const old=f.exports.unlockWithBiometrics();
  await new Promise(r=>setImmediate(r));
  f.respond(async()=>({data:{...f.session(2),user:{id:"new-account"}}}));
  await f.exports.signIn({email:"u@example.test",password:"secret"});
  reject({isAxiosError:true,response:{status:401}});
  await assert.rejects(old);
  assert.equal(f.state().user.id,"new-account");
  assert.equal(f.secrets.get(sessionKey),"2".repeat(64));
});

test("explicit logout suppresses automatic login until a fresh app instance restores enrollment",async()=>{
 const f=await enabledFixture();await f.exports.signOut();
 assert.equal(f.state().biometrics,true);assert.equal(f.exports.takeAutomaticBiometricSignIn(),false);
 await f.exports.restoreSession();assert.equal(f.exports.takeAutomaticBiometricSignIn(),false);
 const next=fixture(f.secrets);await next.exports.restoreSession();assert.equal(next.exports.takeAutomaticBiometricSignIn(),true);
});
test("session expiry offers exactly one automatic attempt and rejection removes enrollment",async()=>{
 const f=await enabledFixture();
 f.respond(async()=>{throw {isAxiosError:true,response:{status:401}};});
 await assert.rejects(f.exports.refreshSession());
 assert.equal(f.exports.takeAutomaticBiometricSignIn(),true);assert.equal(f.exports.takeAutomaticBiometricSignIn(),false);
 await assert.rejects(f.exports.unlockWithBiometrics());assert.equal(f.state().biometrics,false);assert.equal(f.exports.takeAutomaticBiometricSignIn(),false);
});
test("manual biometric retry and password fallback consume any pending automatic prompt",async()=>{
 for(const method of ['unlockWithBiometrics','signIn']){
  const first=await enabledFixture(),f=fixture(first.secrets);await f.exports.restoreSession();
  f.respond(async()=>({data:f.session(2)}));await f.exports[method]({email:"u@example.test",password:"secret"});
  assert.equal(f.state().biometricAutoPrompt,false);assert.equal(f.exports.takeAutomaticBiometricSignIn(),false);
 }
});


test("trusted-device token is sent only for its account and discarded after reinstall", async()=>{
 const f=fixture();
 const token="a".repeat(43);
 f.respond(async()=>({data:{...f.session(1),trusted_device:true,trusted_device_token:token}}));
 const saved = await f.exports.signIn({email:"u@example.test",password:"secret",trust_device:true});
 assert.equal(saved.trustSaved,true);
 assert.ok(f.secrets.has("dation.staff.trust.v1"));
 f.respond(async()=>({data:f.session(2)}));
 await f.exports.signIn({email:"other@example.test",password:"secret"});
 assert.equal(f.calls.at(-1).body.trusted_device_token,undefined);
 await f.exports.signIn({email:"u@example.test",password:"secret"});
 assert.equal(f.calls.at(-1).body.trusted_device_token,token);
 f.secrets.delete("installation-marker");
 await f.exports.signIn({email:"u@example.test",password:"secret"});
 assert.equal(f.calls.at(-1).body.trusted_device_token,undefined);
 assert.equal(f.secrets.has("dation.staff.trust.v1"),false);
});

test("optional trusted-device storage failure does not block login", async()=>{
 const f=fixture(), original=f.secureStore.setItemAsync;
 f.secureStore.setItemAsync=async(k,v)=>{if(k==="dation.staff.trust.v1")throw new Error("Storage unavailable");return original(k,v);};
 f.respond(async()=>({data:{...f.session(1),trusted_device:true,trusted_device_token:"a".repeat(43)}}));
 const result = await f.exports.signIn({email:"u@example.test",password:"secret",trust_device:true});
 assert.equal(result.trustSaved,false);
 assert.equal(f.state().token,"access-1");
});


test("server declining optional trust still signs in and reports the failed preference", async()=>{
 const f=fixture();f.respond(async()=>({data:{...f.session(1),trusted_device:false}}));
 const result=await f.exports.signIn({email:"u@example.test",password:"secret",trust_device:true});
 assert.equal(result.trustSaved,false);assert.equal(f.state().token,"access-1");
 assert.equal(f.secrets.has("dation.staff.trust.v1"),false);
});


test("superseded password sign-in rejects rather than reporting success for the newer account", async()=>{
 const f=fixture();let finish;
 f.respond(async(_url,body)=>body.email==="old@example.test"?new Promise(resolve=>{finish=resolve;}):{data:{...f.session(2),user:{id:"new-user"}}});
 const old=f.exports.signIn({email:"old@example.test",password:"secret",trust_device:true});
 const rejected=assert.rejects(old,{name:"Error"});
 await new Promise(resolve=>setImmediate(resolve));
 await f.exports.signIn({email:"new@example.test",password:"secret"});
 finish({data:{...f.session(1),user:{id:"old-user"},trusted_device:true,trusted_device_token:"a".repeat(43)}});
 await rejected;
 assert.equal(f.state().user.id,"new-user");assert.equal(f.state().token,"access-2");
 assert.equal(f.secrets.has("dation.staff.trust.v1"),false);
});

test("trusting a second account preserves the first account token", async () => {
 const f=fixture();
 f.respond(async(_url,body)=>({data:{...f.session(1),user:{id:body.email},trusted_device:true,trusted_device_token:(body.email.startsWith('first')?'a':'b').repeat(43)}}));
 await f.exports.signIn({email:'first@example.test',password:'secret',trust_device:true});
 await f.exports.signIn({email:'second@example.test',password:'secret',trust_device:true});
 f.respond(async()=>({data:f.session(2)}));
 await f.exports.signIn({email:'FIRST@example.test',password:'secret'});
 assert.equal(f.calls.at(-1).body.trusted_device_token,'a'.repeat(43));
 await f.exports.signIn({email:'second@example.test',password:'secret'});
 assert.equal(f.calls.at(-1).body.trusted_device_token,'b'.repeat(43));
 f.secrets.delete('installation-marker');
 await f.exports.signIn({email:'first@example.test',password:'secret'});
 assert.equal(f.calls.at(-1).body.trusted_device_token,undefined);
 await f.exports.signIn({email:'second@example.test',password:'secret'});
 assert.equal(f.calls.at(-1).body.trusted_device_token,undefined);
});


test("legacy trust migrates and revoking one account preserves the others", async () => {
 const f=fixture(); const a="a".repeat(43), b="b".repeat(43);
 f.secrets.set("installation-marker","1");
 f.secrets.set("dation.staff.trust.v1",JSON.stringify({email:"a@example.test",userId:"a",token:a}));
 assert.equal((await f.trustVault.readDeviceTrust({email:"a@example.test"})).token,a);
 await f.trustVault.writeDeviceTrust("b@example.test","b",b);
 await f.trustVault.clearDeviceTrust("a");
 assert.equal(await f.trustVault.readDeviceTrust({userId:"a"}),null);
 assert.equal((await f.trustVault.readDeviceTrust({userId:"b"})).token,b);
 await f.trustVault.clearDeviceTrust("b");
 assert.equal(f.secrets.has("dation.staff.trust.v1"),false);
});


test("malformed trust storage can be replaced by a new grant", async () => {
 const f=fixture();
 f.secrets.set("installation-marker","1");
 f.secrets.set("dation.staff.trust.v1","{broken");
 assert.equal(await f.trustVault.readDeviceTrust({email:"a@example.test"}),null);
 await f.trustVault.writeDeviceTrust("a@example.test","a","a".repeat(43));
 assert.equal((await f.trustVault.readDeviceTrust({userId:"a"})).token,"a".repeat(43));
});

test("unreadable keychain is not overwritten when granting another account trust", async () => {
 const f=fixture();
 f.secrets.set("installation-marker","1");
 const original=JSON.stringify({email:"a@example.test",userId:"a",token:"a".repeat(43)});
 f.secrets.set("dation.staff.trust.v1",original);
 f.secureStore.getItemAsync=async()=>{throw new Error("Keychain locked")};
 await assert.rejects(f.trustVault.writeDeviceTrust("b@example.test","b","b".repeat(43)),/Keychain locked/);
 assert.equal(f.secrets.get("dation.staff.trust.v1"),original);
});
