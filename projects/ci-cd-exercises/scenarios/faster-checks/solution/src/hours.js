/** Is the cafe open at this time, such as "07:30"? */
export function isOpen(time) {
  return time >= '07:00' && time < '21:30';
}
