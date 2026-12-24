import { NextResponse } from 'next/server';
import { addDecimal8, compareDecimal8, decimal8ToScaled, scaledToDecimal8, subtractDecimal8 } from '@/lib/money';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';
import { loadPostedLedger } from '@/lib/finance/ledger';

function sumCodes(accounts: { code: string; closingDebit: string; closingCredit: string }[], codes: string[], side: 'debit' | 'credit') {
  return addDecimal8(
    accounts.filter((row) => codes.includes(row.code)).map((row) => (side === 'debit' ? row.closingDebit : row.closingCredit))
  );
}

function compareSafeNet(revenue: string, expenses: string) {
  return compareDecimal8(revenue, expenses) >= 0 ? subtractDecimal8(revenue, expenses) : `-${subtractDecimal8(expenses, revenue)}`;
}

function multiplyRate(paid: string, billed: string) {
  if (billed === '0') return '0';
  const ratio = (decimal8ToScaled(paid) * 100n * 100_000_000n) / decimal8ToScaled(billed);
  return scaledToDecimal8(ratio);
}

export async function GET(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const params = new URL(request.url).searchParams;
    const to = params.get('to') || new Date().toISOString().slice(0, 10);
    const from = params.get('from') || `${to.slice(0, 4)}-01-01`;
    const baseCurrencyCode = await tenantBaseCurrency(admin as never, tenantId!);

    const [ledger, payments, expenses, invoices, journals] = await Promise.all([
      loadPostedLedger(admin, tenantId!, from, to).catch(() => ({ accounts: [], lines: [] })),
      admin.from('payments').select('base_amount, amount, payment_date, status').eq('tenant_id', tenantId!).eq('status', 'completed'),
      admin.from('expenses').select('base_amount, amount, expense_date, status, category').eq('tenant_id', tenantId!),
      admin.from('invoices').select('base_outstanding_amount, outstanding_amount, status, due_date, total_amount, paid_amount').eq('tenant_id', tenantId!),
      admin.from('journals').select('id, journal_no, journal_date, description, source_module, total_debit, currency_code, status').eq('tenant_id', tenantId!).order('journal_date', { ascending: false }).limit(8).then(async (result) => {
        if (!result.error) return result;
        return admin.from('journals').select('id, journal_no, journal_date, description, total_debit, is_posted').eq('tenant_id', tenantId!).order('journal_date', { ascending: false }).limit(8);
      }),
    ]);

    const paymentRows = (payments.data ?? []) as { base_amount: number | string | null; amount: number | string | null }[];
    const expenseRows = (expenses.data ?? []) as { base_amount: number | string | null; amount: number | string | null; category: string | null }[];
    const invoiceRows = (invoices.data ?? []) as { base_outstanding_amount: number | string | null; outstanding_amount: number | string | null; status: string | null; total_amount: number | string | null; paid_amount: number | string | null }[];
    const collected = addDecimal8(paymentRows.map((row) => String(row.base_amount ?? row.amount ?? 0)));
    const operationalExpenses = addDecimal8(expenseRows.map((row) => String(row.base_amount ?? row.amount ?? 0)));
    const receivables = addDecimal8(invoiceRows.map((row) => String(row.base_outstanding_amount ?? row.outstanding_amount ?? 0)));
    const billed = addDecimal8(invoiceRows.map((row) => String(row.total_amount ?? 0)));
    const paid = addDecimal8(invoiceRows.map((row) => String(row.paid_amount ?? 0)));
    const income = addDecimal8(ledger.accounts.filter((row) => row.type === 'income').map((row) => row.closingCredit));
    const expenseTotal = addDecimal8(ledger.accounts.filter((row) => row.type === 'expense').map((row) => row.closingDebit));
    const revenue = income !== '0' ? income : collected;
    const expensesValue = expenseTotal !== '0' ? expenseTotal : operationalExpenses;

    const months = new Map<string, { income: string; expenses: string }>();
    const accountType = new Map(ledger.accounts.map((row) => [row.id, row.type]));
    for (const line of ledger.lines) {
      if (line.date < from || line.date > to) continue;
      const key = line.date.slice(0, 7);
      const current = months.get(key) ?? { income: '0', expenses: '0' };
      const type = accountType.get(line.accountId);
      if (type === 'income') current.income = addDecimal8([current.income, line.credit]);
      if (type === 'expense') current.expenses = addDecimal8([current.expenses, line.debit]);
      months.set(key, current);
    }

    return NextResponse.json({
      baseCurrencyCode,
      from,
      to,
      kpis: {
        revenue,
        expenses: expensesValue,
        net: compareSafeNet(revenue, expensesValue),
        cash: sumCodes(ledger.accounts, ['1010', '1011', '1050', '1051'], 'debit'),
        bank: sumCodes(ledger.accounts, ['1020', '1021', '1030', '1031'], 'debit'),
        receivables: sumCodes(ledger.accounts, ['1100'], 'debit') !== '0' ? sumCodes(ledger.accounts, ['1100'], 'debit') : receivables,
        payables: sumCodes(ledger.accounts, ['2010'], 'credit'),
        collectionRate: billed === '0' ? '0' : multiplyRate(paid, billed),
        billed,
      },
      recent: journals.data ?? [],
      monthly: [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, values]) => ({ month, ...values })),
      expenseBreakdown: Object.entries(
        expenseRows.reduce<Record<string, string>>((acc, row) => {
          const key = row.category || 'Other';
          acc[key] = addDecimal8([acc[key] ?? '0', String(row.base_amount ?? row.amount ?? 0)]);
          return acc;
        }, {})
      ).map(([category, amount]) => ({ category, amount })),
      overdue: invoiceRows.filter((row) => row.status === 'overdue' || row.status === 'pending').length,
    });
  } catch (error) {
    return financeError(error, 'Could not load finance dashboard');
  }
}
