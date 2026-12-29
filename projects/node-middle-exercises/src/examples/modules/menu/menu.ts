import type { SoldOutListener, Stock } from '../stock/index.ts';

export class Menu implements SoldOutListener {
  constructor(stock: Stock) {
    stock.register(this);
  }

  soldOut(item: string): void {
    console.log(`Thực đơn: ẩn ${item}`);
  }
}
