import { expect, test } from 'vitest';
import { runExample } from './support/run-example.ts';

test.each([
  ['memory/leak', ['1000 served, 1000 in memory', '2000 served, 2000 in memory', '3000 served, 3000 in memory']],
  ['memory/events', ['latte is ready', '0 listeners']],
  ['memory/bounded', ['[ 3, 1 ]']],
  ['memory/pour', ['Kept 20 cups']],
  ['workers/copies', ["{ name: 'latte' } false", '0 8']],
  ['streams/chunks', ['brew latte', 'serve latte', 'brew mocha', 'serve mocha', 'brew black tea', 'serve black tea']],
  ['streams/backpressure', ['1000 cups are waiting', 'never more than 2 waiting']],
  ['streams/pages', ['read after 0', 'send 2 sales', 'read after 2', 'send 2 sales', 'read after 4', 'send 1 sales', 'read after 5']],
  ['streams/pipeline', ['LATTE', 'MOCHA', 'done']],
  ['streams/broken', ['source closed', 'Disk is full']],
  ['security/pollution', ['true']],
])('%s prints what the lesson says', async (name, lines) => {
  expect(await runExample(name)).toEqual(lines);
});

test('the event loop stays free while a worker roasts', async () => {
  const lines = await runExample('workers/one-worker');
  expect(lines[0]).toBe('Serving other customers');
  expect(lines.at(-1)).toBe('Roasted, heat 1885618076093');
});

test('the pool keeps two threads', async () => {
  const [first] = await runExample('workers/pool');
  expect(first).toBe('[ 21066, 59606, 109517 ] 2 threads');
});

test('the permission model allows only the files that are named', async () => {
  const flags = ['--permission', '--allow-fs-read=src/'];
  await expect(runExample('security/read-menu', ...flags)).rejects.toThrow('ERR_ACCESS_DENIED');
  expect(await runExample('security/read-menu', ...flags, '--allow-fs-read=package.json')).toEqual(['read package.json']);
});
