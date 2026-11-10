import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function fixture(component = "login", supported = true) {
  let cursor = 0, slots = [], user = null, biometrics = false, pending = null;
  let loginAction = async () => { user = { id: "account-1" }; };
  let enableAction = async () => { biometrics = true; };
  let enables = 0, continued = 0, snoozes = 0, unlocks = 0;
  let unlockAction = async () => { user = {id: "account-1"}; biometrics = true; };
  let snoozed = async () => false, saveChoice = async () => {};
  const jsx = (type, props) => ({ type, props });
  const useSession = (select) => select({ user, biometrics });
  useSession.getState = () => ({ user, biometrics });
  const session = {
    useSession,
    signIn: () => loginAction(),
    supportsBiometrics: () => supported,
    setBiometricSignIn: async () => { enables++; await enableAction(); },
    unlockWithBiometrics: async () => { unlocks++; await unlockAction(); },
    errorText: (e) => e.message,
  };
  const deps = {
    "../lib/appLink": {appLinkReturn:()=>null},
    react: {
      useEffect: (effect) => {
        const i = cursor++;
        if (!(i in slots)) slots[i] = { cleanup: effect() };
      },
      useState: (initial) => {
        const i = cursor++;
        if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
        return [slots[i], (v) => { slots[i] = v; }];
      },
      useRef: (initial) => {
        const i = cursor++;
        if (!(i in slots)) slots[i] = {current: initial};
        return slots[i];
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-native": { View: "View", Pressable: "Pressable", ActivityIndicator: "ActivityIndicator" },
    "expo-router": { Redirect: "Redirect", router: {}, useLocalSearchParams: () => ({}) },
    axios: { isAxiosError: (e) => e.isAxiosError },
    "lucide-react-native": Object.fromEntries(["Eye", "EyeOff", "Check", "ArrowRight", "Fingerprint"].map(x => [x, x])),
    "../lib/session": session,
    "../lib/biometricOfferPreference": {
      isBiometricOfferSnoozed: id => snoozed(id),
      snoozeBiometricOffer: async id => { snoozes++; await saveChoice(id); },
      clearBiometricOfferSnooze: async () => {},
    },
    "../lib/i18n": {useT: () => s => s},
    "../lib/pendingInvite": {usePendingInvite: (select) => select({token: pending})},
    "../hooks/useAutomaticBiometricSignIn": {useAutomaticBiometricSignIn() {}},
    "../hooks/useUnsavedChanges": {useUnsavedChanges() {}},
    "../design/theme": {fonts: {}, useTheme: () => ({colors: {}})},
    "../components/AuthLayout": {AuthLayout: "AuthLayout"},
    "../components/OtpInput":{OtpInput:"OtpInput"},
    "../components/Field": {Field: "Field"},
    "../components/BiometricSignInOffer": {BiometricSignInOffer: "Offer"},
  };
  deps["../components/ui"] = deps["./ui"] = Object.fromEntries(["Muted", "Button", "Label", "Title"].map(x => [x, x]));
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(component === "login" ? "src/app/login.tsx" : "src/components/BiometricSignInOffer.tsx", "utf8"), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX},
  }).outputText, {exports, require: (name) => deps[name]});
  function all(node) {
    if (!node || typeof node !== "object") return [];
    if (Array.isArray(node)) return node.flatMap(all);
    return [node, ...all(node.props?.children)];
  }
  const render = () => {
    cursor = 0;
    return all(component === "login" ? exports.default() : exports.BiometricSignInOffer({userId: "account-1", onContinue: () => continued++}));
  };
  return {
    render,
    onSnoozed: action => { snoozed = action; },
    onSaveChoice: action => { saveChoice = action; },
    snoozes: () => snoozes,
    button: (label) => render().find(n => (n.type === "Button" || n.type === "Pressable") && (n.props.label === label || n.props.accessibilityLabel === label)).props,
    user: (value) => { user = value; },
    biometrics: () => { biometrics = true; },
    invite: (value) => {pending = value;},
    onLogin: (action) => {loginAction = action;},
    onEnable: (action) => {enableAction = action;},
    enables: () => enables,
    unlocks: () => unlocks,
    onUnlock: action => { unlockAction = action; },
    continued: () => continued,
  };
}
test("successful password sign-in offers opt-in before redirect; skipping preserves the invitation destination", async () => {
  const f = fixture();
  f.invite("invite-token");
  await f.button("Sign in").onPress();
  let nodes = f.render();
  assert.equal(nodes.some(n => n.type === "Redirect"), false);
  assert.equal(f.enables(), 0);
  nodes.find(n => n.type === "Offer").props.onContinue();
  nodes = f.render();
  const redirect = nodes.find(n => n.type === "Redirect");
  assert.equal(redirect.props.href.pathname, "/invite/[token]");
  assert.equal(redirect.props.href.params.token, "invite-token");
});
test("session publication cannot redirect away before the post-login decision", async () => {
  const f = fixture();
  let finish;
  f.onLogin(() => {
    f.user({id: "account-1"});
    return new Promise(resolve => {finish = resolve;});
  });
  const attempt = f.button("Sign in").onPress();
  assert.equal(f.render().some(n => n.type === "Redirect"), false);
  finish();
  await attempt;
  assert.ok(f.render().some(n => n.type === "Offer"));
});
test("unsupported devices, restored sessions and biometric login skip the setup offer", async () => {
  const unsupported = fixture("login", false);
  await unsupported.button("Sign in").onPress();
  assert.ok(unsupported.render().some(n => n.type === "Redirect"));
  const restored = fixture();
  restored.user({id: "account-1"});
  assert.ok(restored.render().some(n => n.type === "Redirect"));
  const biometric = fixture();
  biometric.biometrics();
  await biometric.button("Sign in with biometrics").onPress();
  assert.ok(biometric.render().some(n => n.type === "Redirect"));
});
test("failed login and pending email challenges never offer biometric setup", async () => {
  for (const error of [Error("Invalid credentials"), {isAxiosError: true, response: {status: 428, data: {code: "LOGIN_VERIFICATION_REQUIRED", challenge: "a".repeat(43)}}}]) {
    const f = fixture();
    f.onLogin(async () => {throw error;});
    await f.button("Sign in").onPress();
    assert.equal(f.render().some(n => n.type === "Offer"), false);
    assert.equal(f.enables(), 0);
  }
});
test("biometric cancellation keeps the offer retryable and Not now never enrolls", async () => {
  const f = fixture("offer");
  f.user({id: "account-1"});
  f.onEnable(async () => {throw Error("Authentication cancelled");});
  await f.button("Enable biometrics").onPress();
  assert.equal(f.continued(), 0);
  assert.ok(f.render().some(n => n.props?.accessibilityRole === "alert"));
  f.button("Not now").onPress();
  assert.equal(f.continued(), 1);
  assert.equal(f.enables(), 1);
});
test("enable is single-flight and cannot continue another account's flow", async () => {
  const f = fixture("offer");
  f.user({id: "account-1"});
  let finish;
  f.onEnable(() => new Promise(resolve => {finish = resolve;}));
  const button = f.button("Enable biometrics");
  const one = button.onPress();
  await button.onPress();
  f.button("Not now").onPress();
  assert.equal(f.enables(), 1);
  assert.equal(f.continued(), 0);
  f.user({id: "account-2"});
  finish();
  await one;
  assert.equal(f.continued(), 0);
});
test("successful opt-in continues once; skipping without enabling remains optional", async () => {
  const f = fixture("offer");
  f.user({id: "account-1"});
  await f.button("Enable biometrics").onPress();
  assert.equal(f.continued(), 1);
  const skip = fixture("offer");
  skip.user({id: "account-1"});
  skip.button("Not now").onPress();
  assert.equal(skip.enables(), 0);
  assert.equal(skip.continued(), 1);
});

test("remembered decline skips offer without changing the invitation destination", async () => {
  const f = fixture(); f.invite("invite-token");
  f.onSnoozed(async id => {assert.equal(id,"account-1"); return true;});
  await f.button("Sign in").onPress();
  assert.equal(f.render().some(n=>n.type==="Offer"),false);
  assert.equal(f.render().find(n=>n.type==="Redirect").props.href.params.token,"invite-token");
});
test("waiting for saved preference never redirects early or offers to a different account", async () => {
  const f=fixture(); let finish;
  f.onSnoozed(()=>new Promise(r=>{finish=r;}));
  const login=f.button("Sign in").onPress();
  await new Promise(r=>setImmediate(r));
  assert.equal(f.render().some(n=>n.type==="Redirect"),false);
  f.user({id:"account-2"}); finish(false); await login;
  assert.equal(f.render().some(n=>n.type==="Offer"),false);
});
test("checked Not now saves the preference once and never enrolls", async () => {
  const f=fixture("offer"); f.user({id:"account-1"});
  f.render().find(n=>n.props?.accessibilityRole==="checkbox").props.onPress();
  let finish; f.onSaveChoice(()=>new Promise(r=>{finish=r;}));
  const skip=f.button("Not now").onPress();
  await f.button("Not now").onPress();
  await f.button("Enable biometrics").onPress();
  assert.equal(f.snoozes(),1); assert.equal(f.continued(),0); assert.equal(f.enables(),0);
  finish(); await skip; assert.equal(f.continued(),1);
});
test("preference write failure offers retry or unchecked continuation", async () => {
  const f=fixture("offer"); f.user({id:"account-1"});
  f.render().find(n=>n.props?.accessibilityRole==="checkbox").props.onPress();
  f.onSaveChoice(async()=>{throw Error("disk");});
  await f.button("Not now").onPress(); assert.equal(f.continued(),0);
  assert.ok(f.render().some(n=>n.props?.accessibilityRole==="alert"));
  f.render().find(n=>n.props?.accessibilityRole==="checkbox").props.onPress();
  await f.button("Not now").onPress(); assert.equal(f.continued(),1);
  assert.equal(f.snoozes(),1);
});

test("biometric login shares the sign-in action row and does not precede the fields", () => {
  const f=fixture();f.biometrics();const nodes=f.render();
  const row=nodes.find(n=>n.type==="View" && n.props.style?.flexDirection==="row" && Array.isArray(n.props.children) && n.props.children.some(c=>c?.props?.label==="Sign in"));
  assert.ok(row);assert.ok(row.props.children.some(c=>c?.props?.accessibilityLabel==="Sign in with biometrics"));
  assert.ok(nodes.findIndex(n=>n.props?.label==="Email address") < nodes.findIndex(n=>n.props?.accessibilityLabel==="Sign in with biometrics"));
  assert.equal(nodes.some(n=>n.props?.children==="Use Face ID or fingerprint, or enter your password below."),false);
  assert.equal(fixture().render().some(n=>n.props?.accessibilityLabel==="Sign in with biometrics"),false);
});
test("biometric button uses its own loading state, blocks duplicate prompts, and keeps password fallback after cancel",async()=>{
  const f=fixture();f.biometrics();let cancel;
  f.onUnlock(()=>new Promise((_,reject)=>{cancel=reject;}));
  const button=f.button("Sign in with biometrics");const attempt=button.onPress();await button.onPress();
  assert.equal(f.unlocks(),1);assert.equal(f.button("Sign in").loading,false);assert.equal(f.button("Sign in").disabled,true);
  assert.equal(f.button("Sign in with biometrics").accessibilityState.busy,true);
  cancel(Error("Authentication cancelled"));await attempt;
  assert.equal(f.button("Sign in with biometrics").disabled,false);
  assert.ok(f.render().some(n=>n.type==="Field"&&n.props.label==="Password"&&n.props.editable));
  assert.equal(f.render().some(n=>n.type==="Redirect"),false);
});
