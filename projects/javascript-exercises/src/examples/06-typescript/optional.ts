interface Order {
  drink: string;
  note?: string;
}

function describe({ drink, note }: Order): string {
  return `${drink}, ${note?.toLowerCase() ?? 'no note'}`;
}

console.log(describe({ drink: 'Iced black coffee', note: 'Less Ice' }));
console.log(describe({ drink: 'Peach tea' }));
