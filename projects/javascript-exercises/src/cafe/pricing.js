export function percentOff(percent) {
  return (amount) => amount - Math.round((amount * percent) / 100);
}

export function checkout(applyDiscount, ...prices) {
  let sum = 0;
  for (const price of prices) {
    sum += price;
  }
  return applyDiscount(sum);
}
