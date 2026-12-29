const drink = { name: 'Milk tea', price: 30000, toppings: ['tapioca pearls'] };
const copy = { ...drink, price: 32000 };
copy.toppings.push('jelly');

console.log(drink.price, copy.price);
console.log(drink.toppings);

const deep = structuredClone(drink);
deep.toppings.push('pudding');
console.log(drink.toppings.length, deep.toppings.length);
