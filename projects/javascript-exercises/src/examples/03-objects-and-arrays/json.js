const order = {
  drink: 'Peach tea',
  note: undefined,
  paidAt: new Date('2026-12-29T08:00:00Z'),
  tags: new Set(['vip']),
};

const text = JSON.stringify(order);
console.log(text);
const back = JSON.parse(text);
console.log(typeof text, typeof back.paidAt);
