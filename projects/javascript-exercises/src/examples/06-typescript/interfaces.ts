interface Drink {
  name: string;
  price: number;
}
type Size = 'M' | 'L';
type OrderLine = { drink: Drink; size: Size };

const line: OrderLine = { drink: { name: 'Iced black coffee', price: 25000 }, size: 'L' };

console.log(line.drink.name, line.size);
