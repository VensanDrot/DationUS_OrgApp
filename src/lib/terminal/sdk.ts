// Browser exports cannot load Stripe Terminal's native bridge.
export function hasTerminalNativeModule() { return false; }
export async function collectTerminalIntent(): Promise<never> {
  throw new Error("TERMINAL_REQUIRES_NATIVE_APP");
}
