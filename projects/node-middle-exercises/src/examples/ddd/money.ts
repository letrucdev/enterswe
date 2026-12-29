export class Money {
  readonly amount: number;

  constructor(amount: number) {
    if (!Number.isInteger(amount) || amount < 0) {
      throw new RangeError('MONEY_INVALID');
    }
    this.amount = amount;
  }

  plus(other: Money): Money {
    return new Money(this.amount + other.amount);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount;
  }
}
