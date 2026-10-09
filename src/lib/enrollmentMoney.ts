/** Match the server's cumulative integer allocation without floating-point rounding. */
export function packRefundCents(price: number, total: number, refunded: number, count: number): number | null {
  if (![price, total, refunded, count].every(Number.isSafeInteger) || price < 0 || total <= 0 || refunded < 0 || count <= 0 || refunded + count > total) return null;
  return Number(BigInt(price) * BigInt(refunded + count) / BigInt(total) - BigInt(price) * BigInt(refunded) / BigInt(total));
}
