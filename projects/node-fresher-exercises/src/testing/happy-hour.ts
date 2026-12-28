const OPENS_AT_HOUR = 14;
const CLOSES_AT_HOUR = 16;
const DISCOUNT_PERCENT = 20;
const VIETNAM_UTC_OFFSET_HOURS = 7;

/** Between 14:00 and 16:00 in Vietnam, every drink is 20% off. */
export function priceAt(price: number, now: Date): number {
  const hour = (now.getUTCHours() + VIETNAM_UTC_OFFSET_HOURS) % 24;
  const isHappyHour = hour >= OPENS_AT_HOUR && hour < CLOSES_AT_HOUR;
  return isHappyHour ? Math.round((price * (100 - DISCOUNT_PERCENT)) / 100) : price;
}
