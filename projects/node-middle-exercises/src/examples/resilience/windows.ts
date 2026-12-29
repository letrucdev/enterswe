/** Both take the times of the requests in milliseconds and return how many get through. */

// #region fixed
export function fixedWindow(times: number[], limit: number, windowMs: number): number {
  const used = new Map<number, number>();
  return times.filter((time) => {
    const window = Math.floor(time / windowMs);
    used.set(window, (used.get(window) ?? 0) + 1);
    return used.get(window)! <= limit;
  }).length;
}
// #endregion fixed

// #region sliding
export function slidingWindow(times: number[], limit: number, windowMs: number): number {
  const taken: number[] = [];
  return times.filter((time) => {
    const recent = taken.filter((earlier) => time - earlier < windowMs);
    if (recent.length >= limit) {
      return false;
    }
    taken.push(time);
    return true;
  }).length;
}
// #endregion sliding
