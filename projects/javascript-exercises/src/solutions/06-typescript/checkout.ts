export interface Item {
  name: string;
  price: number;
  quantity?: number;
}

export type Payment =
  | { method: 'cash'; received: number }
  | { method: 'transfer'; reference: string };

export interface Receipt {
  total: number;
  change: number;
  note: string;
}

export function sumOf<T>(list: T[], amountOf: (element: T) => number): number {
  return list.reduce((sum, element) => sum + amountOf(element), 0);
}

export function checkout(items: Item[], payment: Payment): Receipt | null {
  const total = sumOf(items, ({ price, quantity = 1 }) => price * quantity);
  if (payment.method === 'transfer') {
    return { total, change: 0, note: `Chuyển khoản ${payment.reference}` };
  }
  if (payment.received < total) {
    return null;
  }
  return { total, change: payment.received - total, note: 'Tiền mặt' };
}
