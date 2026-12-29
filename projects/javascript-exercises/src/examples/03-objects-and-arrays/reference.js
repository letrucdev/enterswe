const original = { name: 'Peach tea', price: 35000 };
const same = original;
same.price = 1000;
console.log(original.price);
console.log(original === same, { price: 1000 } === { price: 1000 });

function raise(drink) {
  drink.price += 5000;
}
raise(original);
console.log(original.price);
