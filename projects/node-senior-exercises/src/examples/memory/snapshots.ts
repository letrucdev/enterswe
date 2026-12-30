import { writeHeapSnapshot } from 'node:v8';

class Order {
  id: number;
  constructor(id: number) {
    this.id = id;
  }
}

const lastOrders = new Map<number, Order>();
const serve = (id: number) => lastOrders.set(id, new Order(id));

// #region snapshots
serve(0);
writeHeapSnapshot('before.heapsnapshot');
for (let id = 1; id <= 1_000; id++) serve(id);
writeHeapSnapshot('after.heapsnapshot');
// #endregion snapshots
