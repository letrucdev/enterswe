export interface OrderState {
  orderId: number;
  version: number;
  status: 'PAID' | 'READY' | 'PICKED_UP';
}

/** The screen above the bar. Runs in the browser: messages can be late, repeated, or missing after an outage. */
export class OrderBoard {
  private readonly orders = new Map<number, OrderState>();
  /** The orders heard of since the running reload started. */
  private heard = new Set<number>();

  get ready(): number[] {
    return [...this.orders.values()].filter(({ status }) => status === 'READY').map(({ orderId }) => orderId);
  }

  receive(state: OrderState): void {
    this.heard.add(state.orderId);
    this.keepNewest(state);
  }

  /** Call it after every connect. Messages that arrive while the answer is on its way stay valid. */
  async reload(load: () => Promise<OrderState[]>): Promise<void> {
    this.heard = new Set();
    const states = await load();
    const listed = new Set(states.map(({ orderId }) => orderId));
    for (const id of this.orders.keys()) {
      if (!listed.has(id) && !this.heard.has(id)) {
        this.orders.delete(id);
      }
    }
    states.forEach((state) => this.keepNewest(state));
  }

  private keepNewest(state: OrderState): void {
    const known = this.orders.get(state.orderId);
    if (!known || known.version < state.version) {
      this.orders.set(state.orderId, state);
    }
  }
}
