import { describe, expect, it } from 'vitest';
import { splitBill } from '../../src/cafe/split-bill.js';
import { outputOf } from '../helpers/output-of.js';

describe('bài 1: kiểu dữ liệu', () => {
  it('prints the type of each value', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/values.js'))).toEqual(['string number boolean', 'object object object', 'true']);
  });

  it('changes a let variable and a property of a const object', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/variables.js'))).toEqual(['2 39000']);
  });

  it('compares with == and ===', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/equality.js'))).toEqual(['true', 'false', 'true', 'true true false']);
  });

  it('tells null from undefined', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/empty.js'))).toEqual(['null', 'undefined', 'undefined', 'false true']);
  });

  it('shows truthy and falsy values', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/truthiness.js'))).toEqual(['false false false false', 'false true true true']);
  });

  it('combines conditions with &&, || and !', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/logic.js'))).toEqual(['true', 'true', 'false', 'Không ghi chú', '']);
  });

  it('gives defaults with ?? and ?.', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/defaults.js'))).toEqual(['1', '0', 'undefined', 'Khách lẻ']);
  });

  it('counts money in whole đồng', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/money.js'))).toEqual(['0.30000000000000004', 'false', '73950', '73.950', '9007199254740991']);
  });

  it('turns text into a number', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/parse.js'))).toEqual(['25000 NaN 0 0', '0 true 25000', 'false true false']);
  });

  it('builds strings with template literals', async () => {
    expect(await outputOf(() => import('../../src/examples/01-types/template.js'))).toEqual(['2 x Bạc xỉu: 64000đ', 'Cảm ơn bạn,\nhẹn gặp lại!']);
  });

  it('splits a bill without losing a đồng', () => {
    expect(splitBill(100000, 3)).toEqual({ share: 33333, firstPays: 33334 });
    expect(splitBill(100000, 0)).toBeNull();
    expect(splitBill(1000.5, 2)).toBeNull();
  });
});
