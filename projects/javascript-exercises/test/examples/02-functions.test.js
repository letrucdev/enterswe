import { describe, expect, it } from 'vitest';
import { checkout, percentOff } from '../../src/cafe/pricing.js';
import { outputOf } from '../helpers/output-of.js';

describe('lesson 2: functions and closures', () => {
  it('returns a value or undefined', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/declaration.js'))).toEqual(['35000', 'Order ready: Peach tea', 'undefined']);
  });

  it('writes arrow functions', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/arrow.js'))).toEqual(['58000', 'Peach tea: 35000 VND', "{ name: 'Iced black coffee' }"]);
  });

  it('takes default and rest parameters', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/parameters.js'))).toEqual(['Milk tea (M), toppings: 0', 'Milk tea (L), toppings: 2', 'Milk tea (M), toppings: 1', 'Milk tea (null), toppings: 0']);
  });

  it('calls a callback', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/callback.js'))).toEqual(['Iced black coffee is ready', 'PEACH TEA IS READY']);
  });

  it('keeps variables inside their block', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/scope.js'))).toEqual(['Breeze Cafe welcomes An', 'undefined', 'undefined']);
  });

  it('remembers a variable in a closure', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/closure.js'))).toEqual(['1 2 1']);
  });

  it('compares a pure function with one that changes outside state', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/pure.js'))).toEqual(['29000 58000', '31320 31320']);
  });

  it('applies the discount that it is given', () => {
    expect(checkout(percentOff(10), 29000, 35000)).toBe(57600);
    expect(checkout(percentOff(10))).toBe(0);
  });
});
