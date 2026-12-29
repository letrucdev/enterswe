type Payment =
  | { method: 'cash'; received: number }
  | { method: 'transfer'; reference: string };

function receipt(payment: Payment): string {
  if (payment.method === 'cash') {
    return `Tiền mặt: ${payment.received}đ`;
  }
  return `Chuyển khoản: ${payment.reference}`;
}

console.log(receipt({ method: 'cash', received: 50000 }));
console.log(receipt({ method: 'transfer', reference: 'FT123' }));
