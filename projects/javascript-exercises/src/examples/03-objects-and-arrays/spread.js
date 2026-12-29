const drink = { name: 'Trà sữa', price: 30000, toppings: ['trân châu'] };
const copy = { ...drink, price: 32000 };
copy.toppings.push('thạch');

console.log(drink.price, copy.price);
console.log(drink.toppings);

const deep = structuredClone(drink);
deep.toppings.push('pudding');
console.log(drink.toppings.length, deep.toppings.length);
