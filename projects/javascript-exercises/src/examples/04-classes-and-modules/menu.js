export const menu = [{ name: 'Đen đá', price: 25000 }];

export function priceOf(name) {
  return menu.find((drink) => drink.name === name)?.price;
}

export default 'Quán Gió';
