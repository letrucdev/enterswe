import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bill } from '../src/bill.js';

test('one cup costs the price on the menu', () => {
  assert.equal(bill('Milk coffee', 1), 29000);
});

test('five cups are ten percent cheaper', () => {
  assert.equal(bill('Milk coffee', 5), 130500);
});

test('a drink that is not on the menu is an error', () => {
  assert.throws(() => bill('Beer', 1), /Not on the menu: Beer/);
});
