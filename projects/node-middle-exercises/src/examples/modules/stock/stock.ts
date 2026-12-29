/** What the stock tells others. It does not know who listens. */
export interface SoldOutListener {
  soldOut(item: string): void;
}

export class Stock {
  private readonly listeners: SoldOutListener[] = [];

  register(listener: SoldOutListener): void {
    this.listeners.push(listener);
  }

  takeLast(item: string): void {
    console.log(`Stock: the last ${item} was taken`);
    this.listeners.forEach((listener) => listener.soldOut(item));
  }
}
