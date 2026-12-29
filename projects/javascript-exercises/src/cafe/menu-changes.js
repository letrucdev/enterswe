export function raisePrice(menu, name, extra) {
  return menu.map((drink) => (drink.name === name ? { ...drink, price: drink.price + extra } : drink));
}

export function cheapestNames(menu, count) {
  return menu
    .toSorted((a, b) => a.price - b.price)
    .slice(0, count)
    .map(({ name }) => name);
}
