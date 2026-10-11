/** Payment orchestration only. The backend owns amounts, scope and ledger settlement. */
export type TerminalAttempt = {
  key: string;
  actorId: string;
  organizationId: string;
  bookingId: string;
};
export type TerminalIntent = { id: string; clientSecret: string };
export type TerminalSettlement =
  | { status: "paid"; paymentId: string }
  | { status: "pending" };
export type TerminalCheckoutDependencies = {
  assertCurrent: (attempt: TerminalAttempt) => void;
  // Must atomically return the existing attempt or persist this one before any network call.
  reserve: (attempt: TerminalAttempt) => Promise<TerminalAttempt>;
  beginOrResume: (attempt: TerminalAttempt) => Promise<TerminalIntent>;
  collectAndConfirm: (intent: TerminalIntent) => Promise<void>;
  reconcile: (attempt: TerminalAttempt, intentId: string) => Promise<TerminalSettlement>;
  acknowledge: (attempt: TerminalAttempt, paymentId: string) => Promise<void>;
};

/** One coordinator per mounted checkout. Errors deliberately preserve the recovery attempt. */
export function createTerminalCheckout(deps: TerminalCheckoutDependencies) {
  let busy = false;
  return async (requested: TerminalAttempt): Promise<TerminalSettlement> => {
    if (busy) throw new Error("TERMINAL_CHECKOUT_BUSY");
    busy = true;
    try {
      deps.assertCurrent(requested);
      const attempt = await deps.reserve(requested);
      if (attempt.actorId !== requested.actorId || attempt.organizationId !== requested.organizationId || attempt.bookingId !== requested.bookingId) {
        throw new Error("TERMINAL_SCOPE_CHANGED");
      }
      deps.assertCurrent(attempt);
      const intent = await deps.beginOrResume(attempt);
      deps.assertCurrent(attempt);
      // A prior confirmation may have succeeded even if its response was lost.
      let result = await deps.reconcile(attempt, intent.id);
      deps.assertCurrent(attempt);
      if (result.status !== "paid") {
        await deps.collectAndConfirm(intent);
        deps.assertCurrent(attempt);
        result = await deps.reconcile(attempt, intent.id);
        deps.assertCurrent(attempt);
      }
      if (result.status === "paid") {
        await deps.acknowledge(attempt, result.paymentId);
        deps.assertCurrent(attempt);
      }
      return result;
    } finally {
      busy = false;
    }
  };
}
