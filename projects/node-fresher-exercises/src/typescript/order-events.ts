export type OrderEvent =
  | { type: 'placed'; orderId: number; total: number }
  | { type: 'refunded'; orderId: number; amount: number }
  | { type: 'cancelled'; orderId: number };

/** What the cafe keeps: placed totals, minus refunds and cancelled orders. */
export function revenue(events: OrderEvent[]): number {
  const keptByOrder = new Map<number, number>();
  for (const event of events) {
    const kept = keptByOrder.get(event.orderId) ?? 0;
    switch (event.type) {
      case 'placed':
        keptByOrder.set(event.orderId, event.total);
        break;
      case 'refunded':
        keptByOrder.set(event.orderId, kept - event.amount);
        break;
      case 'cancelled':
        keptByOrder.delete(event.orderId);
        break;
      default:
        // Does not compile when a new event type is not handled above.
        throw new Error(`Unknown event: ${JSON.stringify(event satisfies never)}`);
    }
  }
  return [...keptByOrder.values()].reduce((sum, kept) => sum + kept, 0);
}
