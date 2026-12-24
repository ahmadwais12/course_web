import {
  addDecimal8,
  compareDecimal8,
  isPositiveDecimal8,
  multiplyDecimal8,
  normalizeDecimal8,
  subtractDecimal8,
} from '@/lib/money';
import type { JournalLineInput } from './types';

export function normalizeJournalLines(lines: JournalLineInput[]) {
  if (lines.length < 2 || lines.length > 100) {
    throw new Error('A journal needs 2 to 100 lines.');
  }
  return lines.map((line, index) => {
    const debit = normalizeDecimal8(line.debit ?? '0');
    const credit = normalizeDecimal8(line.credit ?? '0');
    if (!line.accountId || debit === null || credit === null) {
      throw new Error(`Journal line ${index + 1} needs an account and valid amounts.`);
    }
    const debitPositive = isPositiveDecimal8(debit);
    const creditPositive = isPositiveDecimal8(credit);
    if (debitPositive === creditPositive) {
      throw new Error(`Journal line ${index + 1} must be either a debit or a credit.`);
    }
    return { ...line, debit, credit };
  });
}

export function assertBalanced(lines: { debit: string; credit: string }[]) {
  const debit = addDecimal8(lines.map((line) => line.debit));
  const credit = addDecimal8(lines.map((line) => line.credit));
  if (compareDecimal8(debit, credit) !== 0) {
    throw new Error('Debits and credits must balance exactly before posting.');
  }
  if (!isPositiveDecimal8(debit)) {
    throw new Error('A journal must contain a positive debit and credit total.');
  }
  return { debit, credit };
}

export function toBaseAmount(amount: string, rate: string) {
  return multiplyDecimal8(amount, rate);
}

export function realizedFxDifference(invoiceBase: string, paymentBase: string) {
  const invoice = normalizeDecimal8(invoiceBase) ?? '0';
  const payment = normalizeDecimal8(paymentBase) ?? '0';
  const cmp = compareDecimal8(payment, invoice);
  if (cmp === 0) return { gain: '0', loss: '0' };
  if (cmp > 0) return { gain: subtractDecimal8(payment, invoice), loss: '0' };
  return { gain: '0', loss: subtractDecimal8(invoice, payment) };
}
