import { describe, expect, it } from 'vitest';
import { OutOfStockError, Stock } from '../../src/cafe/stock.js';
import { outputOf } from '../helpers/output-of.js';

describe('bài 4: class và module', () => {
  it('creates an object from a class', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/class.js'))).toEqual(['Trà đào: 35000đ', 'true function 0']);
  });

  it('hides a private field', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/private.js'))).toEqual(['50000 []']);
  });

  it('loses this when a method is passed around', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/this.js'))).toEqual(['An chào bạn', 'this là undefined', 'An chào bạn', 'An chào bạn']);
  });

  it('extends a class', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/extends.js'))).toEqual(['54000']);
  });

  it('imports from another module', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/main.js'))).toEqual(['Quán Gió 1 25000']);
  });

  it('refuses to sell what is out of stock', () => {
    const stock = new Stock();
    stock.add('Trà đào', 1);
    stock.take('Trà đào');
    expect(stock.left('Trà đào')).toBe(0);
    expect(() => stock.take('Trà đào')).toThrow(OutOfStockError);
    expect(() => stock.take('Trà đào')).toThrow('Hết Trà đào');
  });
});
