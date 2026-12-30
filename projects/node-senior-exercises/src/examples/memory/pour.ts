// #region pour
const kept: number[][] = [];
for (let i = 0; i < 20_000; i++) {
  const cup = new Array<number>(1_000).fill(i);
  if (i % 1_000 === 0) kept.push(cup);
}
console.log(`Kept ${kept.length} cups`);
// #endregion pour
