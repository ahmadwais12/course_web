import { NextResponse } from 'next/server';
import { multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import { postJournal } from '@/lib/finance/engine';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const [{ data: accounts, error }, { data: txns }] = await Promise.all([
      admin.from('finance_bank_accounts').select('*').eq('tenant_id', tenantId!).order('code'),
      admin.from('finance_bank_transactions').select('*').eq('tenant_id', tenantId!).order('txn_date', { ascending: false }).limit(200),
    ]);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ accounts: accounts ?? [], rows: txns ?? [], baseCurrencyCode: await tenantBaseCurrency(admin as never, tenantId!) });
  } catch (error) {
    return financeError(error, 'Could not load cash and bank');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    const amount = normalizeDecimal8(body.amount);
    const txnType = String(body.txnType ?? 'deposit');
    if (!amount) return NextResponse.json({ error: 'Amount is required.' }, { status: 400 });
    const currencyCode = String(body.currencyCode ?? 'AFN').toUpperCase();
    const rate = currencyCode === 'AFN' ? '1' : (normalizeDecimal8(body.exchangeRate) ?? '1');
    const date = String(body.date ?? new Date().toISOString().slice(0, 10));
    const usd = currencyCode === 'USD';
    const cashCode = usd ? '1011' : '1010';
    const bankCode = usd ? '1021' : '1020';
    const debitCode = txnType === 'withdrawal' ? cashCode : bankCode;
    const creditCode = txnType === 'withdrawal' ? bankCode : cashCode;
    const { data: debit } = await admin.from('accounts').select('id').eq('tenant_id', tenantId!).eq('account_code', debitCode).maybeSingle();
    const { data: credit } = await admin.from('accounts').select('id').eq('tenant_id', tenantId!).eq('account_code', creditCode).maybeSingle();
    if (!debit || !credit) return NextResponse.json({ error: 'Initialize the chart of accounts before cash transfers.' }, { status: 400 });
    const posted = await postJournal(admin, {
      tenantId: tenantId!,
      userId,
      date,
      description: String(body.description ?? `${txnType} ${amount} ${currencyCode}`),
      sourceModule: 'cash_bank',
      postingKind: txnType,
      referenceType: 'cash_bank',
      currencyCode,
      exchangeRate: rate,
      lines: [
        { accountId: debit.id, debit: amount, credit: '0' },
        { accountId: credit.id, debit: '0', credit: amount },
      ],
    });
    const bankAccountId = String(body.bankAccountId ?? '');
    if (bankAccountId) {
      await admin.from('finance_bank_transactions').insert({
        tenant_id: tenantId,
        bank_account_id: bankAccountId,
        journal_id: posted.id,
        txn_date: date,
        txn_type: txnType,
        amount,
        currency_code: currencyCode,
        exchange_rate: rate,
        base_amount: multiplyDecimal8(amount, rate),
        description: String(body.description ?? ''),
        created_by: userId,
      });
    }
    return NextResponse.json({ ok: true, ...posted }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not record cash or bank movement');
  }
}
