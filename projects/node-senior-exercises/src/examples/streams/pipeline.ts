import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const screen = new Writable({
  write(chunk: Buffer, _encoding, done) {
    process.stdout.write(chunk);
    done();
  },
});

// #region pipeline
async function* shout(drinks: AsyncIterable<string>) {
  for await (const drink of drinks) yield `${drink.toUpperCase()}\n`;
}

await pipeline(Readable.from(['latte', 'mocha']), shout, screen);
console.log('done');
// #endregion pipeline
