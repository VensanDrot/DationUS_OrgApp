/** A rejected cleanup step must not skip the remaining reader isolation steps. */
export async function cleanupTerminalReader(sdk: {
  isInitialized: boolean;
  cancelCollectPaymentMethod: () => Promise<unknown>;
  disconnectReader: () => Promise<unknown>;
  clearCachedCredentials: () => Promise<unknown>;
}, release: () => void) {
  try {
    if (sdk.isInitialized) {
      try { await sdk.cancelCollectPaymentMethod(); }
      finally {
        try { await sdk.disconnectReader(); }
        finally { await sdk.clearCachedCredentials(); }
      }
    }
  } finally { release(); }
}

const mountGenerations = new WeakMap<object, symbol>();

/** React may replay effect setup immediately after cleanup in development. */
export function terminalMountEffect(live: { current: boolean }, cleanup: () => Promise<void>) {
  const generation = Symbol();
  mountGenerations.set(live, generation);
  live.current = true;
  return () => {
    live.current = false;
    void Promise.resolve().then(() => {
      if (!live.current && mountGenerations.get(live) === generation) {
        mountGenerations.delete(live);
        return cleanup();
      }
    }).catch(() => {});
  };
}
