export class OutOfStockError extends Error {
  constructor(drink) {
    super(`${drink} is sold out`);
    this.name = 'OutOfStockError';
    this.drink = drink;
  }
}

export class Stock {
  #cups = new Map();

  left(drink) {
    return this.#cups.get(drink) ?? 0;
  }

  add(drink, count) {
    this.#cups.set(drink, this.left(drink) + count);
  }

  take(drink) {
    if (this.left(drink) === 0) {
      throw new OutOfStockError(drink);
    }
    this.add(drink, -1);
  }
}
