import type { InventoryTransaction } from '@/lib/inventory-options';

export type StockCardLine = {
  id: string;
  date: string;
  fromTo: string;
  type: 'in' | 'out' | '';
  quantity: number | null;
  unit: string;
  balance: number | null;
  invoice: string;
  remarks: string;
};

export type StockCardItem = {
  id: string;
  item_name: string;
  bin_card_number: string;
  unit_label: string;
  quantity: number;
  description?: string;
};

/** Build chronological ledger lines with running balance (Word-style stock card). */
export function buildStockCardLines(
  item: StockCardItem,
  transactions: InventoryTransaction[],
  padRows = 8
): StockCardLine[] {
  const chronological = [...transactions].sort(
    (a, b) =>
      a.transaction_date.localeCompare(b.transaction_date) ||
      a.id.localeCompare(b.id)
  );

  let balance = 0;
  const lines: StockCardLine[] = chronological.map((tx) => {
    if (tx.transaction_type === 'in') balance += tx.quantity;
    else balance -= tx.quantity;

    const fromTo =
      tx.transaction_type === 'in'
        ? [tx.location || 'Receipt', tx.department].filter(Boolean).join(' → ') || 'Stock in'
        : [tx.department || tx.location || 'Store', tx.holder_name].filter(Boolean).join(' → ') ||
          'Stock out';

    return {
      id: tx.id,
      date: tx.transaction_date,
      fromTo,
      type: tx.transaction_type,
      quantity: tx.quantity,
      unit: item.unit_label || '',
      balance: Math.round(balance * 1000) / 1000,
      invoice: tx.invoice_number || '',
      remarks: tx.transaction_description || '',
    };
  });

  const emptyNeeded = Math.max(0, padRows - lines.length);
  for (let i = 0; i < emptyNeeded; i += 1) {
    lines.push({
      id: `blank-${i}`,
      date: '',
      fromTo: '',
      type: '',
      quantity: null,
      unit: '',
      balance: null,
      invoice: '',
      remarks: '',
    });
  }

  return lines;
}
