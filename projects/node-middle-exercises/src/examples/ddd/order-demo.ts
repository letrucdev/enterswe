import { Order } from './order.ts';

/** Prints why the order refuses. */
function attempt(work: () => void): void {
  try {
    work();
  } catch (error) {
    console.log((error as Error).message);
  }
}

// #region main
const order = Order.open(12);
order.add(4);
attempt(() => order.add(7));
order.pay();
attempt(() => order.add(1));
console.log(order.cups);
// #endregion main
