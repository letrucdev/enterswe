export async function placeOrder(names, findDrink, saveOrder) {
  try {
    const items = await Promise.all(names.map((name) => findDrink(name)));
    const total = items.reduce((sum, item) => sum + item.price, 0);
    const orderId = await saveOrder({ items, total });
    return { ok: true, orderId, total };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}
