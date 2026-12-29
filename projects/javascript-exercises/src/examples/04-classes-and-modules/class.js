class Drink {
  constructor(name, price) {
    this.name = name;
    this.price = price;
  }
  label() {
    return `${this.name}: ${this.price}đ`;
  }
}

const tea = new Drink('Trà đào', 35000);
console.log(tea.label());
console.log(tea instanceof Drink, typeof Drink);
