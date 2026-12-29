import { expect, test, vi } from 'vitest';
import { runScript } from './run-script.ts';

// Each test starts Node.js, which a busy machine can take long to do.
vi.setConfig({ testTimeout: 30_000 });

const run = (name: string) => runScript(`src/examples/calls/${name}.ts`);

test('one call', async () => {
  expect(await run('first-call')).toEqual(['server: GET /beans -> 200', '200 { price: 30000 }']);
});

test('a slow server', async () => {
  expect(await run('timeout')).toEqual(['HttpTimeoutError']);
});

test('a GET is repeated', async () => {
  expect(await run('retry')).toEqual([
    'server: GET /beans -> 503',
    'server: GET /beans -> 503',
    'server: GET /beans -> 200',
    'client: { price: 30000 }',
  ]);
});

test('a POST is repeated only when asked', async () => {
  expect(await run('post')).toEqual([
    'server: POST /orders -> 503',
    'client: 503',
    'server: POST /orders -> 503',
    'server: POST /orders -> 200',
    'client: 200',
  ]);
});

test('an answer is checked', async () => {
  expect(await run('check-answer')).toEqual(['server: GET /beans -> 200', "false [ 'unit' ]"]);
});
