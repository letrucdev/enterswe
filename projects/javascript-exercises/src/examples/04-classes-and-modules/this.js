class Cashier {
  name = 'An';
  greet() {
    return this === undefined ? 'this is undefined' : `${this.name} says hello`;
  }
}

const cashier = new Cashier();
const greet = cashier.greet;
console.log(cashier.greet());
console.log(greet());
console.log(cashier.greet.bind(cashier)());
console.log((() => cashier.greet())());
