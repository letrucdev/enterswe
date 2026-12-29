const drink: string = 'Trà đào';
const cups: number = 2;
const toppings: string[] = ['thạch'];

function bill(price: number, count: number): number {
  return price * count;
}

console.log(drink, toppings.length, bill(35000, cups));
