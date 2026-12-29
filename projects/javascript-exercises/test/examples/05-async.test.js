import { describe, expect, it } from 'vitest';
import { loadMenu } from '../../src/cafe/load-menu.js';
import { outputOf } from '../helpers/output-of.js';

const TIMER_WAIT_MS = 300;

describe('lesson 5: Promise and async', () => {
  it('runs a timer callback after the rest of the file', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/order-of-run.js'), TIMER_WAIT_MS)).toEqual(['1. Take the order', '2. Greet the next customer', '3. The drink is ready']);
  });

  it('settles a promise later', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/promise.js'), TIMER_WAIT_MS)).toEqual(['Promise { <pending> }', 'Iced black coffee is ready', 'Out of lychee']);
  });

  it('pauses only the async function', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/await.js'))).toEqual(['Start brewing', 'The counter still takes customers', 'White coffee is ready', 'Finished serving']);
  });

  it('catches the error of an awaited promise', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/try-catch.js'))).toEqual(['Sorry: Out of lychee', 'Clean the counter']);
  });

  it('keeps the order of results in Promise.all', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/promise-all.js'))).toEqual(['start Peach tea', 'start Iced black coffee', 'done Iced black coffee', 'done Peach tea', "[ 'Peach tea', 'Iced black coffee' ]"]);
  });

  it('shows what a forgotten await gives', async () => {
    expect(await outputOf(() => import('../../src/examples/05-async/forgot-await.js'))).toEqual(['Yours: [object Promise]', 'Yours: Iced black coffee is ready']);
  });

  it('reads the menu file', async () => {
    expect(await outputOf(() => import('../../src/cafe/print-menu.js'))).toEqual(["[ 'Iced black coffee', 'Peach tea' ]"]);
  });

  it('treats a missing menu file as an empty menu, but not a broken one', async () => {
    expect(await loadMenu('no-such-file.json')).toEqual([]);
    await expect(loadMenu('README.md')).rejects.toThrow(SyntaxError);
  });
});
