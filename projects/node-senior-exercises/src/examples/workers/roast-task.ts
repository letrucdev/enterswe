// #region task
export default function roast(beans: number): number {
  let heat = 0;
  for (let i = 0; i < beans; i++) heat += Math.sqrt(i);
  return Math.round(heat);
}
// #endregion task
