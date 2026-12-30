import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isOpen } from '../src/hours.js';

test('the cafe is open from 07:00 to 21:30', () => {
  assert.equal(isOpen('06:59'), false);
  assert.equal(isOpen('07:00'), true);
  assert.equal(isOpen('21:30'), false);
});
