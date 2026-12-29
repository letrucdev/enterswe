const name = 'Milk coffee';
const price = 29000;
const inStock = true;
const tags = ['coffee', 'milk'];
const drink = { name, price };

console.log(typeof name, typeof price, typeof inStock);
console.log(typeof tags, typeof drink, typeof null);
console.log(Array.isArray(tags));
