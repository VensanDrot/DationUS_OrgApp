export type CustomerFlow = "pay" | "save-card" | "customer-invite";
/** Only public request tokens go to the configured Org website; never staff credentials. */
export function customerFlowPath(kind: CustomerFlow, token: unknown) {
  if (!["pay", "save-card", "customer-invite"].includes(kind) || typeof token !== "string" || !/^[A-Za-z0-9_-]{20,256}$/.test(token))
    throw new Error("This link is unavailable. Contact the business for a new link.");
  return `/${kind}/${encodeURIComponent(token)}`;
}
