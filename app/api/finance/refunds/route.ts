import { NextResponse } from 'next/server';
import { multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import { postRefundJournal } from '@/lib/finance/integrations';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';
import { newId } from '@/lib/id';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { data, error } = await admin.from('finance_refunds').select('*').eq('tenant_id', tenantId!).order('created_at', { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ rows: data ?? [], baseCurrencyCode: await tenantBaseCurrency(admin as never, tenantId!) });
  } catch (error) {
    return financeError(error, 'Could not load refunds');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    const amount = normalizeDecimal8(body.amount);
    if (!amount) return NextResponse.json({ error: 'Amount is required.' }, { status: 400 });
    const currencyCode = String(body.currencyCode ?? 'AFN').toUpperCase();
    const rate = currencyCode === 'AFN' ? '1' : (normalizeDecimal8(body.exchangeRate) ?? '1');
    const refundNo = `REF-${newId().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
    const { data, error } = await admin.from('finance_refunds').insert({
      tenant_id: tenantId,
      student_id: body.studentId || null,
      invoice_id: body.invoiceId || null,
      payment_id: body.paymentId || null,
      refund_no: refundNo,
      amount,
      currency_code: currencyCode,
      exchange_rate: rate,
      base_amount: multiplyDecimal8(amount, rate),
      reason: String(body.reason ?? ''),
      status: 'approved',
      created_by: userId,
      approved_by: userId,
    }).select('id').single();
    if (error || !data) return NextResponse.json({ error: error?.message ?? 'Could not create refund' }, { status: 500 });
    try {
      const posted = await postRefundJournal(admin, {
        tenantId: tenantId!,
        userId,
        refundId: data.id,
        date: new Date().toISOString().slice(0, 10),
        amount,
        currencyCode,
        exchangeRate: rate,
        method: String(body.method ?? 'cash'),
        unpaid: body.unpaid === true,
        deferred: body.deferred === true,
      });
      if (posted?.id) await admin.from('finance_refunds').update({ journal_id: posted.id, status: 'posted' }).eq('id', data.id);
    } catch (postError) {
      return NextResponse.json({ ok: true, id: data.id, warning: postError instanceof Error ? postError.message : 'Refund saved without journal' }, { status: 201 });
    }
    return NextResponse.json({ ok: true, id: data.id, refundNo }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not create refund');
  }
}
