// #region regex
const NAME = /^(\w+\s?)*$/;

for (const length of [20, 24, 28]) {
  const start = performance.now();
  NAME.test('a'.repeat(length) + '!');
  console.log(`${length} letters: ${(performance.now() - start).toFixed(0)} ms`);
}
// #endregion regex
