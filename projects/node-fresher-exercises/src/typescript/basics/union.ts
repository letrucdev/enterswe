type OrderStatus = 'NEW' | 'PAID';

function label(status: OrderStatus, note: string | null): string {
  const text = status === 'PAID' ? 'paid' : 'waiting for payment';
  if (note === null) {
    return text;
  }
  return `${text} (${note.toUpperCase()})`; // note is a string here
}

console.log(label('NEW', null));
console.log(label('PAID', 'takeaway'));
