import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(new URL("../" + file, import.meta.url), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    {
      exports,
      require: (n) => {
        if (!(n in deps)) throw Error(n);
        return deps[n];
      },
      Promise,
    },
  );
  return exports;
}
const { isOwnPush } = load("src/lib/pushPayload.ts", {});
test("notification taps require the current account and ignore arbitrary destinations", () => {
  const data = {
    kind: "staff_notification",
    user_id: "a",
    notification_id: "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
    url: "https://attacker.test",
  };
  assert.equal(isOwnPush(data, "a"), true);
  assert.equal(isOwnPush(data, "b"), false);
  assert.equal(isOwnPush(data, undefined), false);
  assert.equal(isOwnPush({ ...data, kind: "payment" }, "a"), false);
  assert.equal(isOwnPush({ ...data, notification_id: "../admin" }, "a"), false);
});
function fixture() {
  let state,
    user = { id: "a" },
    stored = null,
    permission = { granted: true, canAskAgain: true },
    configEnabled = true,
    failRegister = false,
    failDisable = false,
    token = "ExpoPushToken[abcdefghijkl]",
    getToken = async () => ({ data: token }),
    prompts = 0;
  const calls = [];
  const project = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
  const api = {
    get: async () => ({
      data: { enabled: configEnabled, project_id: project },
    }),
    post: async (path, body) => {
      calls.push({ path, body });
      if (
        (failRegister &&
          path.endsWith("register") &&
          !path.endsWith("unregister")) ||
        (failDisable && path.endsWith("unregister"))
      )
        throw new Error("offline");
      return { data: {} };
    },
  };
  const exports = load("src/lib/push.ts", {
    zustand: {
      create: (init) => {
        state = init();
        return {
          getState: () => state,
          setState: (patch) => (state = { ...state, ...patch }),
        };
      },
    },
    "react-native": { Platform: { OS: "ios" } },
    "expo-constants": {
      __esModule: true,
      default: { expoConfig: { extra: { eas: { projectId: project } } } },
    },
    "expo-secure-store": {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: "device",
      getItemAsync: async () => stored,
      setItemAsync: async (_k, v) => {
        stored = v;
      },
    },
    "./session": {
      api,
      useSession: { getState: () => ({ user }) },
      errorText: (e, f) => e.message || f,
    },
    "./preferences": { usePreferences: { getState: () => ({ locale: "es" }) } },
    "expo-notifications": {
      getPermissionsAsync: async () => permission,
      requestPermissionsAsync: async () => {
        prompts++;
        return permission;
      },
      getExpoPushTokenAsync: () => getToken(),
    },
  });
  return {
    exports,
    calls,
    state: () => state,
    stored: () => stored,
    prompts: () => prompts,
    enable: () => exports.configurePush(true),
    set: (v) => {
      if ("user" in v) user = v.user;
      if ("permission" in v) permission = v.permission;
      if ("configEnabled" in v) configEnabled = v.configEnabled;
      if ("failRegister" in v) failRegister = v.failRegister;
      if ("failDisable" in v) failDisable = v.failDisable;
      if ("getToken" in v) getToken = v.getToken;
    },
  };
}
test("startup never requests permission; setup must be enabled before a prompt", async () => {
  const f = fixture();
  await f.exports.configurePush();
  assert.equal(f.prompts(), 0);
  assert.equal(f.calls.length, 0);
  f.set({
    configEnabled: false,
    permission: { granted: false, canAskAgain: true },
  });
  await assert.rejects(f.enable());
  assert.equal(f.prompts(), 0);
  assert.equal(f.calls.length, 0);
});
test("denied permission never registers and has a recoverable settings explanation", async () => {
  const f = fixture();
  f.set({ permission: { granted: false, canAskAgain: true } });
  await assert.rejects(f.enable());
  assert.equal(f.prompts(), 1);
  assert.equal(f.calls.length, 0);
  assert.equal(f.state().enabled, false);
  assert.ok(f.state().error.includes("settings"));
});
test("explicit opt-in registers the device with locale and retries uncertain registration", async () => {
  const f = fixture();
  f.set({ failRegister: true });
  await assert.rejects(f.enable());
  assert.equal(JSON.parse(f.stored()).desired, true);
  assert.equal(f.state().enabled, false);
  assert.equal(f.state().hasToken, true);
  f.set({ failRegister: false });
  await f.exports.configurePush();
  assert.equal(f.state().enabled, true);
  assert.equal(f.calls.at(-1).body.locale, "es");
  assert.equal(f.prompts(), 0);
});
test("disabling waits for the server; failure does not pretend delivery stopped", async () => {
  const f = fixture();
  await f.enable();
  f.set({ failDisable: true });
  await assert.rejects(f.exports.configurePush(true, true));
  assert.equal(f.state().enabled, true);
  assert.equal(JSON.parse(f.stored()).desired, true);
  f.set({ failDisable: false });
  await f.exports.configurePush(true, true);
  assert.equal(f.state().enabled, false);
  assert.equal(JSON.parse(f.stored()).desired, false);
});
test("switching accounts during token retrieval cannot register for the new account", async () => {
  const f = fixture();
  f.set({
    getToken: async () => {
      f.set({ user: { id: "b" } });
      return { data: "ExpoPushToken[abcdefghijkl]" };
    },
  });
  await f.enable();
  assert.equal(f.calls.length, 0);
  assert.equal(f.stored(), null);
});
test("concurrent opt-in taps share one request", async () => {
  const f = fixture();
  await Promise.all([f.enable(), f.enable()]);
  assert.equal(f.calls.length, 1);
});


test("booking alert preference persists through background token refresh and retries",async()=>{
 const f=fixture();await f.enable();
 await f.exports.configurePush(true,false,false);
 assert.equal(f.state().bookingAlerts,false);
 assert.equal(f.state().enabled,true);
 await f.exports.configurePush();
 assert.equal(f.calls.at(-1).body.booking_alerts,false);
 f.set({failRegister:true});await assert.rejects(()=>f.exports.configurePush(true,false,true));
 f.set({failRegister:false});await f.exports.configurePush();
 assert.equal(f.calls.at(-1).body.booking_alerts,true);
 assert.equal(f.state().bookingAlerts,true);
});
