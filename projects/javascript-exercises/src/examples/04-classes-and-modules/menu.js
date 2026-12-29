export const menu = [{ name: 'Iced black coffee', price: 25000 }];

export function priceOf(name) {
  return menu.find((drink) => drink.name === name)?.price;
}

export default 'Breeze Cafe';
