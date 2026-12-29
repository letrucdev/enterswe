function double(price: number): number {
  return price * 2;
}

// Data from outside: the compiler believes what is declared here.
const input: { price: number } = JSON.parse('{ "price": "25000" }');

console.log(typeof input.price);
console.log(double(input.price));
console.log(input.price + 5000);
