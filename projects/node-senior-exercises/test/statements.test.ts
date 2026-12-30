import { afterEach, expect, test } from 'vitest';
import { Statements, TooBusyError } from '../src/statement/statements.ts';

const visits = [
  { memberId: 1, amount: 45_000 },
  { memberId: 2, amount: 90_000 },
  { memberId: 1, amount: 19_000 },
];
const OPTIONS = { threads: 1, waiting: 1, timeoutMs: 5_000 };
const ENDLESS = new URL('support/endless.task.ts', import.meta.url);

let statements: Statements;
afterEach(() => statements.close());

// #region tests
test('adds up the points of one member', async () => {
  statements = new Statements(OPTIONS);
  expect(await statements.create(1, visits)).toEqual({ memberId: 1, visits: 2, points: 5 });
});

test('a statement that fails does not break the next one', async () => {
  statements = new Statements(OPTIONS);
  await expect(statements.create(1, [{ memberId: 1, amount: -1 }])).rejects.toThrow('Amount must not be negative');
  expect(await statements.create(2, visits)).toEqual({ memberId: 2, visits: 1, points: 9 });
});

test('a wrong amount of another member does not matter', async () => {
  statements = new Statements(OPTIONS);
  expect(await statements.create(2, [...visits, { memberId: 1, amount: -1 }])).toMatchObject({ points: 9 });
});

test('waits for running statements before it closes', async () => {
  statements = new Statements(OPTIONS);
  const running = expect(statements.create(1, visits)).resolves.toMatchObject({ points: 5 });
  await statements.close();
  await running;
});

test('stops a statement that takes too long, and refuses one when the queue is full', async () => {
  statements = new Statements({ ...OPTIONS, timeoutMs: 500, task: ENDLESS });
  const running = statements.create(1, visits);
  const waiting = statements.create(1, visits);
  const both = Promise.all([
    expect(running).rejects.toMatchObject({ name: 'AbortError' }),
    expect(waiting).rejects.toMatchObject({ name: 'AbortError' }),
  ]);
  await expect(statements.create(1, visits)).rejects.toThrow(TooBusyError);
  await both;
});
// #endregion tests
