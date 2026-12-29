const order = { drink: 'Peach tea', quantity: 0, customer: null };

console.log(order.quantity || 1);
console.log(order.quantity ?? 1);
console.log(order.customer?.name);
console.log(order.customer?.name ?? 'Walk-in customer');
