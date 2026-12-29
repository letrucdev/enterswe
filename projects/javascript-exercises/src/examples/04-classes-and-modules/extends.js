class Order {
  constructor(price) { this.price = price; }
  total(cups) { return this.price * cups; }
}

class TakeawayOrder extends Order {
  constructor(price, cupFee) {
    super(price);
    this.cupFee = cupFee;
  }
  total(cups) { return super.total(cups) + this.cupFee * cups; }
}

console.log(new TakeawayOrder(25000, 2000).total(2));
