// A guest count that arrives as text, the way data from a client can.
const order = JSON.parse('{ "guests": "4" }') as { guests: number };

console.log(order.guests + 1);
