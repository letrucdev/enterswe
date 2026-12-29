const menu = [
  { name: 'Iced black coffee', price: 25000 },
  { name: 'Peach tea', price: 35000 },
  { name: 'Cold brew', price: 55000 },
];

console.log(menu.map((drink) => drink.name));
console.log(menu.filter((drink) => drink.price < 40000).length);
console.log(menu.find((drink) => drink.price > 30000).name);
console.log(menu.find((drink) => drink.price > 90000));
