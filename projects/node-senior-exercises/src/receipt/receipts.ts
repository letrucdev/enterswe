export interface Line {
  receiptId: number;
  drink: string;
  amount: number;
}

export interface Receipt {
  id: number;
  lines: Line[];
  total: number;
}

/** Puts the lines of a day into receipts, in the order in which each receipt first appears. */
export function toReceipts(lines: Line[]): Receipt[] {
  const receipts = new Map<number, Receipt>();
  for (const line of lines) {
    const id = line.receiptId;
    let receipt = receipts.get(id);
    if (!receipt) {
      receipt = { id, lines: [], total: 0 };
      receipts.set(id, receipt);
    }
    receipt.lines.push(line);
    receipt.total += line.amount;
  }
  return [...receipts.values()];
}
