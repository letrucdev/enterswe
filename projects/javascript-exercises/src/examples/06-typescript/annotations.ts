const drink: string = 'Peach tea';
const cups: number = 2;
const toppings: string[] = ['jelly'];

function bill(price: number, count: number): number {
  return price * count;
}

console.log(drink, toppings.length, bill(35000, cups));
