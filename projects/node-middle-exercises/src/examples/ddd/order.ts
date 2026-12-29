const MAX_CUPS = 10;

export class Order {
  // #region open
  readonly id: number;

  private constructor(id: number) {
    this.id = id;
  }

  static open(id: number): Order {
    return new Order(id);
  }
  // #endregion open

  // #region rules
  private paid = false;
  private total = 0;

  get cups(): number {
    return this.total;
  }

  add(cups: number): void {
    if (this.paid || this.total + cups > MAX_CUPS) {
      throw new Error(this.paid ? 'ORDER_ALREADY_PAID' : 'TOO_MANY_CUPS');
    }
    this.total += cups;
  }

  pay(): void {
    this.paid = true;
  }
  // #endregion rules
}
