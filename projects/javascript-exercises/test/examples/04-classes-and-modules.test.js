import { describe, expect, it } from 'vitest';
import { OutOfStockError, Stock } from '../../src/cafe/stock.js';
import { outputOf } from '../helpers/output-of.js';

describe('lesson 4: classes and modules', () => {
  it('creates an object from a class', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/class.js'))).toEqual(['Peach tea: 35000 VND', 'true function 0']);
  });

  it('hides a private field', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/private.js'))).toEqual(['50000 []']);
  });

  it('loses this when a method is passed around', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/this.js'))).toEqual(['An says hello', 'this is undefined', 'An says hello', 'An says hello']);
  });

  it('extends a class', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/extends.js'))).toEqual(['54000']);
  });

  it('imports from another module', async () => {
    expect(await outputOf(() => import('../../src/examples/04-classes-and-modules/main.js'))).toEqual(['Breeze Cafe 1 25000']);
  });

  it('refuses to sell what is out of stock', () => {
    const stock = new Stock();
    stock.add('Peach tea', 1);
    stock.take('Peach tea');
    expect(stock.left('Peach tea')).toBe(0);
    expect(() => stock.take('Peach tea')).toThrow(OutOfStockError);
    expect(() => stock.take('Peach tea')).toThrow('Peach tea is sold out');
  });
});
