import { NextResponse } from 'next/server';
import { multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import { postMappedPair } from '@/lib/finance/engine';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const [{ data: funds, error }, { data: txns }] = await Promise.all([
      admin.from('finance_funds').select('*').eq('tenant_id', tenantId!).order('code'),
      admin.from('finance_fund_transactions').select('*').eq('tenant_id', tenantId!).order('txn_date', { ascending: false }).limit(200),
    ]);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ funds: funds ?? [], rows: txns ?? [], baseCurrencyCode: await tenantBaseCurrency(admin as never, tenantId!) });
  } catch (error) {
    return financeError(error, 'Could not load funds');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    const amount = normalizeDecimal8(body.amount);
    const fundId = String(body.fundId ?? '');
    if (!amount || !fundId) return NextResponse.json({ error: 'Fund and amount are required.' }, { status: 400 });
    const { data: fund } = await admin.from('finance_funds').select('*').eq('id', fundId).eq('tenant_id', tenantId!).maybeSingle();
    if (!fund) return NextResponse.json({ error: 'Fund not found.' }, { status: 404 });
    const direction = String(body.direction ?? 'receipt');
    const currencyCode = String(body.currencyCode ?? 'AFN').toUpperCase();
    const rate = currencyCode === 'AFN' ? '1' : (normalizeDecimal8(body.exchangeRate) ?? '1');
    const date = String(body.date ?? new Date().toISOString().slice(0, 10));
    const mapping =
      fund.code === 'ZAK'
        ? { module: 'funds', type: direction === 'receipt' ? 'zakat_receipt' : 'zakat_disbursement', debit: '1020', credit: direction === 'receipt' ? '3140' : '1020' }
        : fund.code === 'WAQF'
          ? { module: 'funds', type: 'waqf_receipt', debit: '1020', credit: '3150' }
          : fund.is_restricted
            ? { module: 'donations', type: 'restricted_grant', debit: '1020', credit: '3110' }
            : { module: 'donations', type: 'unrestricted_donation', debit: '1020', credit: '4200' };
    const posted = await postMappedPair(admin, {
      tenantId: tenantId!,
      userId,
      date,
      description: String(body.description ?? `${fund.name} ${direction}`),
      sourceModule: 'funds',
      sourceDocumentId: `${fundId}:${date}:${amount}:${direction}`,
      postingKind: direction,
      module: mapping.module,
      transactionType: mapping.type,
      fallbackDebit: direction === 'receipt' ? mapping.debit : '5307',
      fallbackCredit: direction === 'receipt' ? mapping.credit : '1020',
      amount,
      currencyCode,
      exchangeRate: rate,
      fundId,
    });
    await admin.from('finance_fund_transactions').insert({
      tenant_id: tenantId,
      fund_id: fundId,
      journal_id: posted.id,
      txn_date: date,
      direction: direction === 'disbursement' ? 'disbursement' : 'receipt',
      amount,
      currency_code: currencyCode,
      exchange_rate: rate,
      base_amount: multiplyDecimal8(amount, rate),
      description: String(body.description ?? ''),
      created_by: userId,
    });
    return NextResponse.json({ ok: true, ...posted }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not record fund transaction');
  }
}
