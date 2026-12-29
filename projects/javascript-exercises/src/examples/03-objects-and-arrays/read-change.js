const drink = { name: 'Peach tea', price: 35000 };
drink.price = 39000;
drink.size = 'L';
const key = 'name';
console.log(drink[key], drink);

const queue = ['An', 'Binh'];
queue.push('Chi');
console.log(queue[0], queue.length, queue.at(-1));
