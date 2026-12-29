class Drink {
  constructor(name, price) {
    this.name = name;
    this.price = price;
  }
  label() {
    return `${this.name}: ${this.price} VND`;
  }
  static free(name) {
    return new Drink(name, 0);
  }
}

const tea = new Drink('Peach tea', 35000);
console.log(tea.label());
console.log(tea instanceof Drink, typeof Drink, Drink.free('Water').price);
