const sold = new Map();
for (const drink of ['Đen đá', 'Trà đào', 'Đen đá']) {
  sold.set(drink, (sold.get(drink) ?? 0) + 1);
}
console.log(sold);
console.log([...sold]);

const guests = new Set(['An', 'Bình', 'An']);
console.log(guests.size, guests.has('An'));
