import { EventEmitter } from 'node:events';
import { queryObjects } from 'node:v8';
import { expect, test } from 'vitest';
import { Label, TableDisplays } from '../src/table-display/table-display.ts';

// #region behaviour
test('shows only the drinks of its own table', () => {
  const orders = new EventEmitter();
  const shown: string[] = [];
  new TableDisplays(orders).open(5, ({ text }) => shown.push(text));
  orders.emit('ready', { table: 5, drink: 'latte' });
  orders.emit('ready', { table: 6, drink: 'mocha' });
  expect(shown).toEqual(['LATTE']);
});
// #endregion behaviour

// #region leaks
test('a closed display leaves nothing behind', () => {
  const orders = new EventEmitter();
  const displays = new TableDisplays(orders);
  const shown: string[] = [];
  const stayOpen = displays.open(1, ({ text }) => shown.push(text));
  for (let i = 0; i < 1_000; i++) displays.open(1, () => {})();
  expect(orders.listenerCount('ready')).toBe(1);
  orders.emit('ready', { table: 1, drink: 'latte' });
  expect(shown).toEqual(['LATTE']);
  stayOpen();
  expect(orders.listenerCount('ready')).toBe(0);
});

test('keeps at most 500 labels', () => {
  const displays = new TableDisplays(new EventEmitter());
  const before = queryObjects(Label, { format: 'count' });
  for (let i = 0; i < 5_000; i++) displays.label(`latte, note ${i}`);
  expect(queryObjects(Label, { format: 'count' }) - before).toBeLessThanOrEqual(500);
  expect(displays.label('latte')).toBe(displays.label('latte'));
});
// #endregion leaks
