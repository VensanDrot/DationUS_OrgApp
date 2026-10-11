import { parseUsd } from "../money";
export type TerminalQuote = {
  operation_key: string; subtotal_cents: number; tax_cents: number; tip_cents: number;
  total_cents: number; currency: string; location_id: string; status: string;
  tips_allowed: boolean; tip_editable: boolean; allocation: "SERVICE" | "CANCELLATION_FEE";
};
export function terminalTipPreview(quote: TerminalQuote, draft: string) {
  const tip = quote.tips_allowed && quote.tip_editable ? parseUsd(draft) : quote.tip_cents;
  const valid = tip !== null && tip <= quote.subtotal_cents && tip <= 99_999_999;
  return { tip, valid, changed: tip !== quote.tip_cents,
    total: valid ? quote.subtotal_cents + quote.tax_cents + tip! : null };
}

/** A Pay tap authorizes only the amount/currency/tip shown to the customer. */
export function terminalQuoteMatchesSelection(quote: TerminalQuote, total: number | null, tip: number | null, currency: string) {
  return quote.status === "PROCESSING" && quote.total_cents === total && quote.tip_cents === tip && quote.currency === currency;
}
