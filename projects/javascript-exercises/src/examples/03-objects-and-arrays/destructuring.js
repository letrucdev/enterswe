const order = { drink: 'Đen đá', price: 25000, table: 4 };
const { drink, quantity = 1, ...rest } = order;
console.log(drink, quantity, rest);

const [first, , third] = ['An', 'Bình', 'Chi'];
console.log(first, third);

const describe = ({ drink, table }) => `Bàn ${table}: ${drink}`;
console.log(describe(order));
