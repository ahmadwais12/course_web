import { NextResponse } from 'next/server';
import { addDecimal8, compareDecimal8, subtractDecimal8 } from '@/lib/money';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';
import { loadPostedLedger, trialBalanceTotals } from '@/lib/finance/ledger';

export async function GET(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const params = new URL(request.url).searchParams;
    const from = params.get('from') ?? '0001-01-01';
    const to = params.get('to') ?? '9999-12-31';
    const report = params.get('report') ?? 'trial-balance';
    const ledger = await loadPostedLedger(admin, tenantId!, from, to);
    const baseCurrencyCode = await tenantBaseCurrency(admin as never, tenantId!);
    const active = ledger.accounts.filter((row) => row.debit !== '0' || row.credit !== '0' || row.openingDebit !== '0' || row.openingCredit !== '0' || row.closingDebit !== '0' || row.closingCredit !== '0');
    const tb = trialBalanceTotals(active);

    if (report === 'income-statement') {
      const income = addDecimal8(active.filter((row) => row.type === 'income').map((row) => subtractDecimal8(row.credit, row.debit) === row.credit || compareDecimal8(row.credit, row.debit) >= 0 ? subtractDecimal8(row.credit, row.debit) : '0'));
      const expenses = addDecimal8(active.filter((row) => row.type === 'expense').map((row) => compareDecimal8(row.debit, row.credit) >= 0 ? subtractDecimal8(row.debit, row.credit) : '0'));
      return NextResponse.json({ report, rows: active.filter((row) => row.type === 'income' || row.type === 'expense'), income, expenses, net: compareDecimal8(income, expenses) >= 0 ? subtractDecimal8(income, expenses) : `-${subtractDecimal8(expenses, income)}`, baseCurrencyCode, from, to, balanced: tb.debit === tb.credit });
    }

    if (report === 'balance-sheet') {
      const assets = addDecimal8(active.filter((row) => row.type === 'asset').map((row) => row.closingDebit));
      const liabilities = addDecimal8(active.filter((row) => row.type === 'liability').map((row) => row.closingCredit));
      const equity = addDecimal8(active.filter((row) => row.type === 'equity').map((row) => row.closingCredit));
      const income = addDecimal8(active.filter((row) => row.type === 'income').map((row) => compareDecimal8(row.credit, row.debit) >= 0 ? subtractDecimal8(row.credit, row.debit) : '0'));
      const expenses = addDecimal8(active.filter((row) => row.type === 'expense').map((row) => compareDecimal8(row.debit, row.credit) >= 0 ? subtractDecimal8(row.debit, row.credit) : '0'));
      const currentEarnings = compareDecimal8(income, expenses) >= 0 ? subtractDecimal8(income, expenses) : '0';
      return NextResponse.json({
        report,
        rows: active.filter((row) => ['asset', 'liability', 'equity'].includes(row.type)),
        assets,
        liabilities,
        equity: addDecimal8([equity, currentEarnings]),
        currentEarnings,
        balanced: assets === addDecimal8([liabilities, equity, currentEarnings]),
        baseCurrencyCode,
        from,
        to,
      });
    }

    if (report === 'ar-aging' || report === 'ap-aging') {
      const today = new Date().toISOString().slice(0, 10);
      if (report === 'ar-aging') {
        const { data, error } = await admin
          .from('invoices')
          .select('id, invoice_number, student_id, outstanding_amount, due_date, currency_code, status')
          .eq('tenant_id', tenantId!)
          .gt('outstanding_amount', 0);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        const rows = ((data ?? []) as { id: string; invoice_number: string; outstanding_amount: string | number; due_date: string | null; currency_code: string | null; status: string | null }[]).map((row) => {
          const due = row.due_date ?? today;
          const days = Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${due}T00:00:00Z`)) / 86400000));
          const bucket = days === 0 ? 'current' : days <= 30 ? '1-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '90+';
          return { id: row.id, code: row.invoice_number, name: row.invoice_number, type: bucket, closing: row.outstanding_amount, days, dueDate: due };
        });
        return NextResponse.json({ report, rows, baseCurrencyCode, from, to });
      }
      const { data, error } = await admin
        .from('expenses')
        .select('id, vendor, invoice_number, amount, expense_date, status, currency_code')
        .eq('tenant_id', tenantId!)
        .in('status', ['approved', 'pending']);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      const rows = ((data ?? []) as { id: string; vendor: string | null; invoice_number: string | null; amount: string | number; expense_date: string | null; currency_code: string | null }[]).map((row) => {
        const due = row.expense_date ?? today;
        const days = Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${due}T00:00:00Z`)) / 86400000));
        const bucket = days <= 30 ? '1-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '90+';
        return { id: row.id, code: row.invoice_number ?? row.id.slice(0, 8), name: row.vendor ?? 'Supplier', type: bucket, closing: row.amount, days, dueDate: due };
      });
      return NextResponse.json({ report, rows, baseCurrencyCode, from, to });
    }

    if (report === 'cash-flow') {
      const cashCodes = new Set(['1010', '1011', '1020', '1021', '1030', '1031', '1040', '1050', '1051']);
      const cashLines = ledger.lines.filter((line) => cashCodes.has(line.accountCode) && line.date >= from);
      const inflow = addDecimal8(cashLines.map((line) => line.debit));
      const outflow = addDecimal8(cashLines.map((line) => line.credit));
      return NextResponse.json({ report, rows: cashLines, inflow, outflow, net: compareDecimal8(inflow, outflow) >= 0 ? subtractDecimal8(inflow, outflow) : `-${subtractDecimal8(outflow, inflow)}`, baseCurrencyCode, from, to });
    }

    return NextResponse.json({
      report: 'trial-balance',
      rows: active,
      totals: tb,
      balanced: tb.debit === tb.credit,
      baseCurrencyCode,
      from,
      to,
    });
  } catch (error) {
    return financeError(error, 'Could not prepare financial statements');
  }
}
