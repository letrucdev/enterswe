import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menu } from '../src/bill.js';
import { page } from '../src/board.js';

test('the board shows every drink with its price', () => {
  for (const [drink, price] of Object.entries(menu)) assert.ok(page().includes(`${drink}: ${price} VND`));
});
