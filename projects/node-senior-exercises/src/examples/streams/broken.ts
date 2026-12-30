import { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

// #region broken
async function* rows() {
  try {
    for (let id = 1; ; id++) yield await Promise.resolve(`row ${id}\n`);
  } finally {
    console.log('source closed');
  }
}

const full = new Writable({
  write: (_chunk, _encoding, done) => done(new Error('Disk is full')),
});

await pipeline(rows, full).catch((error: Error) => console.log(error.message));
// #endregion broken
