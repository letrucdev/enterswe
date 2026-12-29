import { describe, expect, it } from 'vitest';
import { checkout, percentOff } from '../../src/cafe/pricing.js';
import { outputOf } from '../helpers/output-of.js';

describe('bài 2: function và closure', () => {
  it('returns a value or undefined', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/declaration.js'))).toEqual(['35000', 'Xong món Trà đào', 'undefined']);
  });

  it('writes arrow functions', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/arrow.js'))).toEqual(['58000', 'Trà đào: 35000đ', "{ name: 'Đen đá' }"]);
  });

  it('takes default and rest parameters', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/parameters.js'))).toEqual(['Trà sữa (M), 0 topping', 'Trà sữa (L), 2 topping', 'Trà sữa (M), 1 topping', 'Trà sữa (null), 0 topping']);
  });

  it('calls a callback', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/callback.js'))).toEqual(['Đen đá đã xong', 'TRÀ ĐÀO ĐÃ XONG']);
  });

  it('keeps variables inside their block', async () => {
    expect(await outputOf(() => import('../../src/examples/02-functions/scope.js'))).toEqual(['Quán Gió chào An', 'undefined', 'undefined']);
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
