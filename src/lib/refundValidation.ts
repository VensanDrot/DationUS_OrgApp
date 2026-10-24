// A refund has separate principal and tip pools, even when its total fits.
export function refundValidation(amount: number | null, tip: number | null, maximum: number, maximumTip: number): { key: string; limit?: number } | null {
  if (amount === null || !Number.isSafeInteger(amount) || amount <= 0) return { key: "Enter a valid amount" };
  if (amount > maximum) return { key: "Only {{amount}} remains refundable on this payment", limit: maximum };
  if (tip === null || !Number.isSafeInteger(tip) || tip < 0) return { key: "Enter a valid tip amount" };
  if (tip > amount) return { key: "Tip cannot exceed the refund amount" };
  if (tip > maximumTip) return { key: "Only {{amount}} of tip remains refundable", limit: maximumTip };
  if (amount - tip > maximum - maximumTip) return { key: "Only {{amount}} of the base amount remains refundable — raise the tip portion or lower the amount", limit: maximum - maximumTip };
  return null;
}
