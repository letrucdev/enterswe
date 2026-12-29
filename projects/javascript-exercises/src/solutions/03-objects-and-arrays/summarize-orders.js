export function summarizeOrders(orders) {
  let total = 0;
  const cups = new Map();
  for (const { items } of orders) {
    for (const { drink, price, quantity } of items) {
      total += price * quantity;
      cups.set(drink, (cups.get(drink) ?? 0) + quantity);
    }
  }

  const names = new Set(orders.map(({ customer }) => customer));
  const customers = [...names].toSorted((a, b) => a.localeCompare(b, 'vi'));
  // Each entry of a Map is a [key, value] pair.
  const [best] = [...cups].toSorted(([, a], [, b]) => b - a);
  return { total, cups, customers, bestSeller: best?.[0] ?? null };
}
