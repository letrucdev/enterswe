// #region day
const day = Temporal.PlainDate.from('2026-12-15');
const start = day.toZonedDateTime('Asia/Ho_Chi_Minh');

console.log(start.toString());
console.log(new Date(start.epochMilliseconds).toISOString());
console.log(day.add({ days: 1 }).toString());
// #endregion day
