function order(drink, size = 'M', ...toppings) {
  return `${drink} (${size}), ${toppings.length} topping`;
}

console.log(order('Trà sữa'));
console.log(order('Trà sữa', 'L', 'trân châu', 'thạch'));
console.log(order('Trà sữa', undefined, 'thạch'));
console.log(order('Trà sữa', null));
