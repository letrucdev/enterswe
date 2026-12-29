import { afterEach, expect, test, vi } from 'vitest';

/** Imports an example file and returns what it printed. */
async function run(load: () => Promise<unknown>): Promise<unknown[][]> {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  await load();
  return log.mock.calls;
}

afterEach(() => {
  vi.restoreAllMocks();
});

test('a type does not change the value at run time', async () => {
  expect(await run(() => import('../../src/typescript/basics/erased.ts'))).toEqual([['41']]);
});

test('narrows a union before using it', async () => {
  expect(await run(() => import('../../src/typescript/basics/union.ts'))).toEqual([
    ['waiting for payment'],
    ['paid (TAKEAWAY)'],
  ]);
});

test('checks an unknown value before reading it', async () => {
  expect(await run(() => import('../../src/typescript/basics/unknown.ts'))).toEqual([
    ['out of milk'],
    ['out of ice'],
    ['unknown error'],
  ]);
});

test('takes the type of the keys from the object', async () => {
  expect(await run(() => import('../../src/typescript/basics/sizes.ts'))).toEqual([[35_000]]);
});

test('reads the field that belongs to the kind of payment', async () => {
  expect(await run(() => import('../../src/typescript/basics/payment.ts'))).toEqual([['card ACB']]);
});
