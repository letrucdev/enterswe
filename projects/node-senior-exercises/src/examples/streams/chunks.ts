import { Readable } from 'node:stream';

// #region chunks
function* cups() {
  for (const drink of ['latte', 'mocha', 'black tea']) {
    console.log(`brew ${drink}`);
    yield drink;
  }
}

for await (const drink of Readable.from(cups(), { highWaterMark: 1 })) {
  console.log(`serve ${drink}`);
}
// #endregion chunks
