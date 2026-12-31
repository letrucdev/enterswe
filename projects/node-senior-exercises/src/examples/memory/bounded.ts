import { LRUCache } from 'lru-cache';

// #region bounded
const lastOrders = new LRUCache<number, string>({ max: 2 });
lastOrders.set(1, 'latte');
lastOrders.set(2, 'mocha');
lastOrders.get(1);
lastOrders.set(3, 'black tea');
console.log([...lastOrders.keys()]);
// #endregion bounded
