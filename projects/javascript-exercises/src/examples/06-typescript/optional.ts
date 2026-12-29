interface Order {
  drink: string;
  note?: string;
}

function describe({ drink, note }: Order): string {
  return `${drink}, ${note?.toLowerCase() ?? 'không ghi chú'}`;
}

console.log(describe({ drink: 'Đen đá', note: 'Ít Đá' }));
console.log(describe({ drink: 'Trà đào' }));
