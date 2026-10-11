import { NativeModules, Platform } from "react-native";
import type { TerminalIntent } from "./checkout";
import type { useStripeTerminal } from "@stripe/stripe-terminal-react-native";

type TerminalSdk = ReturnType<typeof useStripeTerminal>;

/** Do not load the SDK/provider in an older dev client that lacks its native module. */
export function hasTerminalNativeModule() {
  return (Platform.OS === "ios" || Platform.OS === "android") && !!NativeModules.StripeTerminalReactNative;
}

/** SDK must be initialized and connected to the server-selected account/location first. */
export async function collectTerminalIntent(sdk: TerminalSdk, intent: TerminalIntent, assertCurrent: () => void, onCollecting: (collecting: boolean) => void = () => {}) {
  assertCurrent();
  const retrieved = await sdk.retrievePaymentIntent(intent.clientSecret);
  if (retrieved.error) throw retrieved.error;
  assertCurrent();
  if (!retrieved.paymentIntent || retrieved.paymentIntent.id !== intent.id) throw new Error("TERMINAL_INTENT_MISMATCH");
  let paymentIntent = retrieved.paymentIntent;
  // Reconcile these with the server; never re-present a paid or pending intent.
  if (paymentIntent.status === "succeeded" || paymentIntent.status === "processing" || paymentIntent.status === "requiresCapture") return;
  if (paymentIntent.status === "requiresPaymentMethod") {
    onCollecting(true);
    const collected = await (async () => {
      try {
        return await sdk.collectPaymentMethod({ paymentIntent, skipTipping: true });
      } finally {
        onCollecting(false);
      }
    })();
    if (collected.error) throw collected.error;
    assertCurrent();
    if (!collected.paymentIntent || collected.paymentIntent.id !== intent.id) throw new Error("TERMINAL_INTENT_MISMATCH");
    paymentIntent = collected.paymentIntent;
  }
  if (paymentIntent.status !== "requiresConfirmation") throw new Error("TERMINAL_INTENT_NOT_COLLECTABLE");
  assertCurrent();
  const confirmed = await sdk.confirmPaymentIntent({ paymentIntent });
  if (confirmed.error) throw confirmed.error;
  assertCurrent();
  // No success/ledger mutation here: the backend must independently verify Stripe.
}

/** Stripe returns an object even when permissions are denied. */
export async function requireTerminalPermissions(request: () => Promise<{ error: unknown }>) {
  const result = await request();
  if (result.error) throw new Error("TERMINAL_PERMISSIONS_REQUIRED");
}

/** Never reuse credentials from a previous workspace, including after failed cleanup. */
export async function resetTerminalAccount(sdk: Pick<TerminalSdk, "disconnectReader" | "clearCachedCredentials">) {
  await sdk.disconnectReader();
  const cleared = await sdk.clearCachedCredentials();
  if (cleared.error) throw cleared.error;
}
