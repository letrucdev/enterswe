import { describe, expect, it } from 'vitest';
import { cheapestNames, raisePrice } from '../../src/cafe/menu-changes.js';
import { outputOf } from '../helpers/output-of.js';

describe('lesson 3: objects and arrays', () => {
  it('reads and changes', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/read-change.js'))).toEqual(["Peach tea { name: 'Peach tea', price: 39000, size: 'L' }", 'An 3 Chi']);
  });

  it('shares one object between names', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/reference.js'))).toEqual(['1000', 'true false', '6000']);
  });

  it('copies one level with spread', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/spread.js'))).toEqual(['30000 32000', "[ 'tapioca pearls', 'jelly' ]", '2 3']);
  });

  it('destructures', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/destructuring.js'))).toEqual(['Iced black coffee 1 { price: 25000, table: 4 }', 'An Chi', 'Table 4: Iced black coffee']);
  });

  it('maps, filters and finds', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/transform.js'))).toEqual(["[ 'Iced black coffee', 'Peach tea', 'Cold brew' ]", '2', 'Peach tea', 'undefined']);
  });

  it('reduces and sorts', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/reduce-sort.js'))).toEqual(['69000', '[ 25000, 35000, 9000 ]', '[ 9000, 25000, 35000 ]', '[ 35000, 9000, 25000 ]', "[ 'Émile', 'Zoe' ]"]);
  });

  it('counts with Map and Set', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/map-set.js'))).toEqual(["Map(2) { 'Iced black coffee' => 2, 'Peach tea' => 1 }", "[ [ 'Iced black coffee', 2 ], [ 'Peach tea', 1 ] ]", '2 true']);
  });

  it('turns an object into JSON and back', async () => {
    expect(await outputOf(() => import('../../src/examples/03-objects-and-arrays/json.js'))).toEqual(['{"drink":"Peach tea","paidAt":"2026-12-29T08:00:00.000Z","tags":{}}', 'string string']);
  });

  it('changes a menu without touching the old one', () => {
    const menu = [{ name: 'Peach tea', price: 35000 }, { name: 'Iced black coffee', price: 25000 }];
    expect(raisePrice(menu, 'Iced black coffee', 2000)[1].price).toBe(27000);
    expect(menu[1].price).toBe(25000);
    expect(cheapestNames(menu, 1)).toEqual(['Iced black coffee']);
  });
});
