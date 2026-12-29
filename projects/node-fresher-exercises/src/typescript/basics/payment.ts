type Payment = { method: 'cash'; received: number } | { method: 'card'; bank: string };

function receipt(payment: Payment): string {
  switch (payment.method) {
    case 'cash':
      return `cash ${payment.received}`;
    case 'card':
      return `card ${payment.bank}`;
    default:
      throw new Error(`Unknown payment: ${String(payment satisfies never)}`);
  }
}

console.log(receipt({ method: 'card', bank: 'ACB' }));
