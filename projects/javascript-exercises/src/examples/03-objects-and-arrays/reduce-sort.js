const prices = [35000, 9000, 25000];
console.log(prices.reduce((sum, price) => sum + price, 0));

console.log(prices.toSorted());
console.log(prices.toSorted((a, b) => a - b));
console.log(prices);

const names = ['Zoe', 'Émile'];
console.log(names.toSorted((a, b) => a.localeCompare(b, 'en')));
