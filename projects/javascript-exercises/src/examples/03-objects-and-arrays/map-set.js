const sold = new Map();
for (const drink of ['Iced black coffee', 'Peach tea', 'Iced black coffee']) {
  sold.set(drink, (sold.get(drink) ?? 0) + 1);
}
console.log(sold);
console.log([...sold]);

const guests = new Set(['An', 'Binh', 'An']);
console.log(guests.size, guests.has('An'));
