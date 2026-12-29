type Payment = { method: 'cash'; received: number } | { method: 'card'; bank: string };

function receipt(payment: Payment): string {
  switch (payment.method) {
    case 'cash':
      return `tiền mặt ${payment.received}`;
    case 'card':
      return `thẻ ${payment.bank}`;
    default:
      throw new Error(`Unknown payment: ${String(payment satisfies never)}`);
  }
}

console.log(receipt({ method: 'card', bank: 'ACB' }));
