function order(drink, size = 'M', ...toppings) {
  return `${drink} (${size}), toppings: ${toppings.length}`;
}

console.log(order('Milk tea'));
console.log(order('Milk tea', 'L', 'tapioca pearls', 'jelly'));
console.log(order('Milk tea', undefined, 'jelly'));
console.log(order('Milk tea', null));
