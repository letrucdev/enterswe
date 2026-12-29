// #region percentile
/** The time within which `percent` of the requests finished. */
export function percentile(times: number[], percent: number): number {
  const sorted = times.toSorted((a, b) => a - b);
  return sorted[Math.ceil((percent / 100) * sorted.length) - 1]!;
}

export const average = (times: number[]) => times.reduce((sum, time) => sum + time, 0) / times.length;
// #endregion percentile
