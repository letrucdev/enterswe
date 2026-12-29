export function orderLine(order) {
  const price = Number(order.price);
  if (order.price === null || String(order.price).trim() === '' || !Number.isSafeInteger(price) || price < 0) {
    return null;
  }
  const quantity = order.quantity ?? 1;
  const name = order.customer?.name || 'Walk-in customer';
  return `${name}: ${quantity} x ${order.drink} = ${(price * quantity).toLocaleString('en-US')} VND`;
}
