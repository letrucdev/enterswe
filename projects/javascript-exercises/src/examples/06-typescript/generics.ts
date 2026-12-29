function last<T>(items: T[]): T | undefined {
  return items.at(-1);
}

const drink = last(['Iced black coffee', 'Peach tea']);
const price = last([25000, 35000]);

console.log(drink?.toUpperCase(), price);
console.log(last([]));
