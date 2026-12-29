console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);

// Money is a whole number of đồng, so sums stay exact.
const total = 29000 * 3;
const discount = Math.round(total * 0.15);
console.log(total - discount);
console.log((total - discount).toLocaleString('vi-VN'));
console.log(Number.MAX_SAFE_INTEGER);
