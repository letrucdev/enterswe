export class Order {
  #items = [];

  add(name, price, quantity = 1) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Số lượng phải là số nguyên dương');
    }
    this.#items.push({ name, price, quantity });
  }

  get items() {
    return structuredClone(this.#items);
  }

  get total() {
    return this.#items.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
  }
}
