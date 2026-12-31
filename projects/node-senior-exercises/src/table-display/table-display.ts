import type { EventEmitter } from 'node:events';
import { LRUCache } from 'lru-cache';

export interface OrderReady {
  table: number;
  drink: string;
}

/** The text of one drink on a display, with the note of the customer. */
export class Label {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
}

const MAX_LABELS = 500;

/** Shows the drinks that are ready on the displays of the tables. */
export class TableDisplays {
  private readonly labels = new LRUCache<string, Label>({ max: MAX_LABELS });

  constructor(private readonly orders: EventEmitter) {}

  /** @returns a function that closes the display */
  open(table: number, show: (label: Label) => void): () => void {
    const onReady = (order: OrderReady) => {
      if (order.table === table) show(this.label(order.drink));
    };
    this.orders.on('ready', onReady);
    return () => this.orders.off('ready', onReady);
  }

  label(drink: string): Label {
    let label = this.labels.get(drink);
    if (!label) {
      label = new Label(drink.toUpperCase());
      this.labels.set(drink, label);
    }
    return label;
  }
}
