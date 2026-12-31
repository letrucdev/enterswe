/** Is the cafe open at this time, such as "07:30"? */
export function isOpen(time) {
  const now = Temporal.PlainTime.from(time);
  return Temporal.PlainTime.compare(now, '07:00') >= 0 && Temporal.PlainTime.compare(now, '21:30') < 0;
}
