export function createTab(discount = (amount) => amount) {
  let sum = 0;
  return {
    add(...prices) {
      for (const price of prices) {
        sum += price;
      }
    },
    total() {
      return discount(sum);
    },
  };
}
