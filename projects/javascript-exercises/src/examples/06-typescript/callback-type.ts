function apply(price: number, rule: (amount: number) => number): number {
  return rule(price);
}

console.log(apply(35000, (amount) => amount - 5000));
