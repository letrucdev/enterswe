function cupPrice(base, extra) {
  return base + extra;
}

function announce(drink) {
  console.log(`Order ready: ${drink}`);
}

console.log(cupPrice(29000, 6000));
console.log(announce('Peach tea'));
