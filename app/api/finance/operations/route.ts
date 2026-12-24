import { NextResponse } from 'next/server';
import { multiplyDecimal8, normalizeDecimal8, subtractDecimal8 } from '@/lib/money';
import { postJournal, postMappedPair } from '@/lib/finance/engine';
import { financeError, requireFinanceTenant } from '@/lib/finance/http';
import { listPurchases } from '@/lib/inventory-store';
import { listAssets } from '@/lib/asset-store';

export async function GET(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const kind = new URL(request.url).searchParams.get('kind') ?? 'payroll';
    if (kind === 'payroll') {
      const { data, error } = await admin.from('payroll').select('id, name, payroll_period, pay_date, status, total_net, currency_code, base_total_net').eq('tenant_id', tenantId!).order('pay_date', { ascending: false });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ rows: data ?? [] });
    }
    if (kind === 'inventory') {
      const purchases = await listPurchases({});
      return NextResponse.json({
        rows: purchases.map((row) => ({
          ...row,
          invoice_number: row.reference,
          supplier: (row as { supplier_name?: string }).supplier_name ?? row.supplier_id,
          total: row.total_price,
        })),
      });
    }
    if (kind === 'assets') {
      const assets = await listAssets({});
      return NextResponse.json({ rows: assets });
    }
    if (kind === 'reconciliation') {
      const [{ data, error }, { data: banks }] = await Promise.all([
        admin.from('bank_reconciliations').select('*').eq('tenant_id', tenantId!).order('statement_date', { ascending: false }),
        admin.from('finance_bank_accounts').select('id, code, name, currency_code').eq('tenant_id', tenantId!).order('code'),
      ]);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ rows: data ?? [], banks: banks ?? [] });
    }
    if (kind === 'fx') {
      const { data, error } = await admin.from('journals').select('id, journal_no, journal_date, description, total_debit, currency_code, source_module').eq('tenant_id', tenantId!).eq('source_module', 'fx').order('journal_date', { ascending: false });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ rows: data ?? [] });
    }
    return NextResponse.json({ error: 'Unknown operation.' }, { status: 400 });
  } catch (error) {
    return financeError(error, 'Could not load finance operations');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    const kind = String(body.kind ?? '');
    const date = String(body.date ?? new Date().toISOString().slice(0, 10));
    const amount = normalizeDecimal8(body.amount ?? '0') ?? '0';

    if (kind === 'payroll-post' || kind === 'payroll-pay') {
      const payrollId = String(body.payrollId ?? '');
      let postedAmount = amount;
      let currencyCode = String(body.currencyCode ?? 'AFN');
      let exchangeRate = String(body.exchangeRate ?? '1');
      if (payrollId) {
        const { data: run } = await admin.from('payroll').select('id, total_net, currency_code, exchange_rate').eq('id', payrollId).eq('tenant_id', tenantId!).maybeSingle();
        if (run) {
          postedAmount = normalizeDecimal8(run.total_net) ?? postedAmount;
          currencyCode = String(run.currency_code ?? currencyCode);
          exchangeRate = String(run.exchange_rate ?? exchangeRate);
        }
      }
      if (postedAmount === '0') return NextResponse.json({ error: 'Payroll amount is required.' }, { status: 400 });
      const posted = await postMappedPair(admin, {
        tenantId: tenantId!,
        userId,
        date,
        description: String(body.description ?? (kind === 'payroll-pay' ? 'Payroll payment' : 'Payroll posting')),
        sourceModule: 'payroll',
        sourceDocumentId: payrollId || date,
        postingKind: kind === 'payroll-pay' ? 'payment' : 'accrual',
        module: 'payroll',
        transactionType: kind === 'payroll-pay' ? 'payroll_paid' : 'payroll_posted',
        fallbackDebit: kind === 'payroll-pay' ? '2020' : String(body.expenseCode ?? '5001'),
        fallbackCredit: kind === 'payroll-pay' ? '1020' : '2020',
        amount: postedAmount,
        currencyCode,
        exchangeRate,
      });
      return NextResponse.json({ ok: true, ...posted }, { status: 201 });
    }
    if (kind === 'inventory-purchase') {
      const posted = await postMappedPair(admin, {
        tenantId: tenantId!,
        userId,
        date,
        description: String(body.description ?? 'Inventory purchase'),
        sourceModule: 'inventory',
        sourceDocumentId: String(body.sourceId ?? date),
        postingKind: 'purchase',
        module: 'purchases',
        transactionType: 'inventory_purchase',
        fallbackDebit: '1200',
        fallbackCredit: '2010',
        amount,
        currencyCode: String(body.currencyCode ?? 'AFN'),
        exchangeRate: String(body.exchangeRate ?? '1'),
      });
      return NextResponse.json({ ok: true, ...posted }, { status: 201 });
    }
    if (kind === 'depreciation') {
      const posted = await postMappedPair(admin, {
        tenantId: tenantId!,
        userId,
        date,
        description: String(body.description ?? 'Monthly depreciation'),
        sourceModule: 'assets',
        sourceDocumentId: String(body.assetId ?? date),
        postingKind: 'depreciation',
        module: 'assets',
        transactionType: 'depreciation',
        fallbackDebit: '5803',
        fallbackCredit: '1492',
        amount,
        currencyCode: 'AFN',
        exchangeRate: '1',
      });
      return NextResponse.json({ ok: true, ...posted }, { status: 201 });
    }
    if (kind === 'fx-revalue') {
      const gain = body.gain === true;
      const posted = await postMappedPair(admin, {
        tenantId: tenantId!,
        userId,
        date,
        description: String(body.description ?? 'Foreign currency revaluation'),
        sourceModule: 'fx',
        sourceDocumentId: `revalue:${date}`,
        postingKind: gain ? 'gain' : 'loss',
        module: 'fx',
        transactionType: gain ? 'fx_gain' : 'fx_loss',
        fallbackDebit: gain ? '1100' : '5703',
        fallbackCredit: gain ? '4310' : '1100',
        amount,
        currencyCode: 'AFN',
        exchangeRate: '1',
      });
      return NextResponse.json({ ok: true, ...posted }, { status: 201 });
    }
    if (kind === 'statement-import') {
      const bankAccountId = String(body.bankAccountId ?? '');
      const lines = Array.isArray(body.lines) ? body.lines as { date?: string; amount?: string; description?: string; reference?: string }[] : [];
      if (!bankAccountId || !lines.length) return NextResponse.json({ error: 'Bank account and statement lines are required.' }, { status: 400 });
      const { data: bank } = await admin.from('finance_bank_accounts').select('id, currency_code').eq('id', bankAccountId).eq('tenant_id', tenantId!).maybeSingle();
      if (!bank) return NextResponse.json({ error: 'Bank account not found.' }, { status: 404 });
      const rows = lines.map((line) => ({
        tenant_id: tenantId,
        bank_account_id: bankAccountId,
        txn_date: String(line.date ?? date),
        txn_type: 'statement',
        amount: normalizeDecimal8(line.amount ?? '0') ?? '0',
        currency_code: bank.currency_code ?? 'AFN',
        exchange_rate: '1',
        base_amount: normalizeDecimal8(line.amount ?? '0') ?? '0',
        reference: line.reference ?? null,
        description: line.description ?? 'Imported statement line',
        reconciled: false,
        created_by: userId,
      }));
      const { error } = await admin.from('finance_bank_transactions').insert(rows);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, imported: rows.length }, { status: 201 });
    }
    if (kind === 'reconcile') {
      const { data: bank } = await admin.from('finance_bank_accounts').select('id').eq('tenant_id', tenantId!).eq('id', String(body.bankAccountId ?? '')).maybeSingle();
      if (!bank) return NextResponse.json({ error: 'Bank account is required.' }, { status: 400 });
      const statement = normalizeDecimal8(body.statementBalance ?? '0') ?? '0';
      const book = normalizeDecimal8(body.bookBalance ?? '0') ?? '0';
      const { error } = await admin.from('bank_reconciliations').insert({
        tenant_id: tenantId,
        bank_account_id: bank.id,
        statement_date: date,
        statement_balance: statement,
        book_balance: book,
        difference: subtractDecimal8(statement, book),
        status: 'completed',
        notes: String(body.notes ?? ''),
        created_by: userId,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    if (kind === 'supplier-payment') {
      const posted = await postMappedPair(admin, {
        tenantId: tenantId!,
        userId,
        date,
        description: String(body.description ?? 'Supplier payment'),
        sourceModule: 'payables',
        sourceDocumentId: String(body.sourceId ?? date),
        postingKind: 'payment',
        module: 'purchases',
        transactionType: 'supplier_payment',
        fallbackDebit: '2010',
        fallbackCredit: '1020',
        amount,
        currencyCode: String(body.currencyCode ?? 'AFN'),
        exchangeRate: String(body.exchangeRate ?? '1'),
      });
      return NextResponse.json({ ok: true, ...posted }, { status: 201 });
    }
    void postJournal;
    return NextResponse.json({ error: 'Unknown operation.' }, { status: 400 });
  } catch (error) {
    return financeError(error, 'Could not post finance operation');
  }
}
