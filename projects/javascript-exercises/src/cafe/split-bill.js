/** Splits a bill into whole đồng that add up to the total again. */
export function splitBill(total, people) {
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(people) || people < 1) {
    return null;
  }
  const remainder = total % people;
  const share = (total - remainder) / people;
  return { share, firstPays: share + remainder };
}
