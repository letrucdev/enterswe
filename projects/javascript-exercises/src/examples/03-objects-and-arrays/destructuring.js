const order = { drink: 'Iced black coffee', price: 25000, table: 4 };
const { drink, quantity = 1, ...rest } = order;
console.log(drink, quantity, rest);

const [first, , third] = ['An', 'Binh', 'Chi'];
console.log(first, third);

const describe = ({ drink, table }) => `Table ${table}: ${drink}`;
console.log(describe(order));
