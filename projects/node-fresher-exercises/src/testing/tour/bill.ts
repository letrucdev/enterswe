const FREE_DELIVERY_FROM = 100_000;
const DELIVERY_FEE = 15_000;

export function deliveryFee(total: number): number {
  if (total < 0) throw new RangeError('Total cannot be negative');
  return total >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}

export function isExpired(expiresAt: Date, now: Date): boolean {
  return now > expiresAt;
}
