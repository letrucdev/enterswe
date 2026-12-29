type Payment =
  | { method: 'cash'; received: number }
  | { method: 'transfer'; reference: string };

function receipt(payment: Payment): string {
  if (payment.method === 'cash') {
    return `Cash: ${payment.received} VND`;
  }
  return `Transfer: ${payment.reference}`;
}

console.log(receipt({ method: 'cash', received: 50000 }));
console.log(receipt({ method: 'transfer', reference: 'FT123' }));
