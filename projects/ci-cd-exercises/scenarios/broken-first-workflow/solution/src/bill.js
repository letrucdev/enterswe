export const menu = { 'Milk coffee': 29000, 'Peach tea': 39000, 'Lychee tea': 42000 };

/** Ten percent off from five cups. */
export function bill(drink, cups) {
  if (!(drink in menu)) throw new Error(`Not on the menu: ${drink}`);
  const total = menu[drink] * cups;
  return cups >= 5 ? total * 0.9 : total;
}
