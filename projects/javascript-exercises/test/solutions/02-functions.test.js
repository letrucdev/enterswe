import { describe, expect, it } from 'vitest';
import { createTab } from '../../src/solutions/02-functions/tab.js';

describe('createTab', () => {
  it('adds any number of prices', () => {
    const tab = createTab();
    tab.add(25000);
    tab.add(35000, 29000);
    expect(tab.total()).toBe(89000);
  });

  it('keeps two tabs apart', () => {
    const first = createTab();
    const second = createTab();
    first.add(25000);
    expect(second.total()).toBe(0);
  });

  it('applies the discount to the sum, however often total is read', () => {
    const tab = createTab((amount) => amount - 5000);
    tab.add(25000, 35000);
    expect(tab.total()).toBe(55000);
    expect(tab.total()).toBe(55000);
  });

  it('shows the sum only through total', () => {
    expect(Object.keys(createTab()).sort()).toEqual(['add', 'total']);
  });
});
