import { Order } from './order.js';

export class MemberOrder extends Order {
  #percent;

  constructor(percent) {
    super();
    this.#percent = percent;
  }

  get total() {
    return super.total - Math.round((super.total * this.#percent) / 100);
  }
}
