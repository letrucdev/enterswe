import { queryObjects } from 'node:v8';

// #region leak
class Order {
  id: number;
  constructor(id: number) {
    this.id = id;
  }
}

const lastOrders = new Map<number, Order>();

function serve(id: number) {
  lastOrders.set(id, new Order(id));
}
// #endregion leak

// #region count
for (let id = 1; id <= 3_000; id++) {
  serve(id);
  if (id % 1_000 === 0) console.log(`${id} served, ${queryObjects(Order, { format: 'count' })} in memory`);
}
// #endregion count
