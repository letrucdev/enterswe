let revenue = 0;
function sell(price) {
  revenue += price;
  return revenue;
}
const withTax = (price) => price + Math.round(price * 0.08);

console.log(sell(29000), sell(29000));
console.log(withTax(29000), withTax(29000));
