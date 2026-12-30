import { once } from 'node:events';
import { Writable } from 'node:stream';

// #region slow-guest
const guest = new Writable({
  objectMode: true,
  highWaterMark: 2,
  write: (_cup, _encoding, done) => setTimeout(done, 20),
});
// #endregion slow-guest

// #region ignore
for (let cup = 1; cup <= 1_000; cup++) guest.write(cup);
console.log(`${guest.writableLength} cups are waiting`);
// #endregion ignore

await new Promise((resolve) => guest.destroy().once('close', resolve));

const patient = new Writable({
  objectMode: true,
  highWaterMark: 2,
  write: (_cup, _encoding, done) => void setImmediate(done),
});
let most = 0;
// #region respect
for (let cup = 1; cup <= 100; cup++) {
  const hasRoom = patient.write(cup);
  most = Math.max(most, patient.writableLength);
  if (!hasRoom) await once(patient, 'drain');
}
// #endregion respect
console.log(`never more than ${most} waiting`);
