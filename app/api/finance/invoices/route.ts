import { NextResponse } from 'next/server';
import { multiplyDecimal8, normalizeDecimal8, subtractDecimal8 } from '@/lib/money';
import { postCreditNoteJournal, postDeferredTuitionRecognition, postInvoiceJournal } from '@/lib/finance/integrations';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';
import { newId } from '@/lib/id';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const [{ data, error }, { data: students }, baseCurrencyCode] = await Promise.all([
      admin.from('invoices').select('id, invoice_number, student_id, amount, discount_amount, tax_amount, total_amount, paid_amount, outstanding_amount, currency_code, exchange_rate, base_amount, status, issue_date, due_date, description, journal_id').eq('tenant_id', tenantId!).order('issue_date', { ascending: false }).limit(300),
      admin.from('students').select('id, full_name, student_code').eq('tenant_id', tenantId!).order('full_name').limit(500),
      tenantBaseCurrency(admin as never, tenantId!),
    ]);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const studentById = new Map(((students ?? []) as { id: string; full_name: string | null; student_code: string | null }[]).map((row) => [row.id, row]));
    return NextResponse.json({
      baseCurrencyCode,
      students: students ?? [],
      rows: ((data ?? []) as Record<string, unknown>[]).map((row) => ({
        ...row,
        studentName: studentById.get(String(row.student_id ?? ''))?.full_name ?? '—',
      })),
    });
  } catch (error) {
    return financeError(error, 'Could not load invoices');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    if (body.action === 'credit-note' || body.action === 'recognize-deferred') {
      const invoiceId = String(body.invoiceId ?? '').trim();
      const amount = normalizeDecimal8(body.amount);
      if (!invoiceId || !amount) return NextResponse.json({ error: 'Invoice and amount are required.' }, { status: 400 });
      const { data: invoice, error: invoiceError } = await admin
        .from('invoices')
        .select('id, student_id, outstanding_amount, currency_code, exchange_rate, issue_date, status')
        .eq('id', invoiceId)
        .eq('tenant_id', tenantId!)
        .maybeSingle();
      if (invoiceError || !invoice) return NextResponse.json({ error: invoiceError?.message ?? 'Invoice not found.' }, { status: 404 });
      const date = String(body.date ?? new Date().toISOString().slice(0, 10));
      if (body.action === 'recognize-deferred') {
        const posted = await postDeferredTuitionRecognition(admin, {
          tenantId: tenantId!,
          userId,
          sourceId: `${invoiceId}:recognize:${date}`,
          date,
          amount,
          currencyCode: String(invoice.currency_code ?? 'AFN'),
          exchangeRate: String(invoice.exchange_rate ?? '1'),
        });
        return NextResponse.json({ ok: true, ...posted }, { status: 201 });
      }
      const outstanding = normalizeDecimal8(invoice.outstanding_amount) ?? '0';
      const nextOutstanding = subtractDecimal8(outstanding, amount);
      if (nextOutstanding.startsWith('-')) return NextResponse.json({ error: 'Credit note exceeds the outstanding balance.' }, { status: 400 });
      const posted = await postCreditNoteJournal(admin, {
        tenantId: tenantId!,
        userId,
        invoiceId,
        date,
        amount,
        currencyCode: String(invoice.currency_code ?? 'AFN'),
        exchangeRate: String(invoice.exchange_rate ?? '1'),
        scholarship: body.scholarship === true,
        studentId: invoice.student_id,
      });
      await admin.from('invoices').update({
        outstanding_amount: nextOutstanding,
        status: nextOutstanding === '0' ? 'paid' : invoice.status,
        notes: String(body.reason ?? 'Credit note'),
        updated_at: new Date().toISOString(),
      }).eq('id', invoiceId).eq('tenant_id', tenantId!);
      return NextResponse.json({ ok: true, ...posted, outstanding: nextOutstanding }, { status: 201 });
    }

    const studentId = String(body.studentId ?? '').trim();
    const amount = normalizeDecimal8(body.amount);
    const currencyCode = String(body.currencyCode ?? 'AFN').toUpperCase();
    const exchangeRate = currencyCode === 'AFN' ? '1' : (normalizeDecimal8(body.exchangeRate) ?? '');
    const issueDate = String(body.issueDate ?? new Date().toISOString().slice(0, 10));
    if (!studentId || !amount) return NextResponse.json({ error: 'Student and amount are required.' }, { status: 400 });
    const baseCurrencyCode = await tenantBaseCurrency(admin as never, tenantId!);
    const rate = currencyCode === baseCurrencyCode ? '1' : exchangeRate;
    if (!rate) return NextResponse.json({ error: 'Exchange rate is required.' }, { status: 400 });
    const invoiceNumber = `INV-${newId().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
    const { data, error } = await admin.from('invoices').insert({
      tenant_id: tenantId,
      invoice_number: invoiceNumber,
      student_id: studentId,
      amount,
      discount_amount: normalizeDecimal8(body.discountAmount ?? '0') ?? '0',
      tax_amount: normalizeDecimal8(body.taxAmount ?? '0') ?? '0',
      currency_code: currencyCode,
      exchange_rate: rate,
      base_amount: multiplyDecimal8(amount, rate),
      base_currency_code: baseCurrencyCode,
      issue_date: issueDate,
      due_date: String(body.dueDate ?? issueDate),
      description: String(body.description ?? 'Tuition invoice'),
      status: 'pending',
      created_by: userId,
    }).select('id').single();
    if (error || !data) return NextResponse.json({ error: error?.message ?? 'Could not create invoice' }, { status: 500 });

    if (body.description || body.revenueCode) {
      await admin.from('finance_invoice_items').insert({
        tenant_id: tenantId,
        invoice_id: data.id,
        description: String(body.description ?? 'Tuition'),
        quantity: 1,
        unit_amount: amount,
      });
    }

    try {
      const posted = await postInvoiceJournal(admin, {
        tenantId: tenantId!,
        userId,
        invoiceId: data.id,
        date: issueDate,
        amount,
        currencyCode,
        exchangeRate: rate,
        revenueCode: String(body.revenueCode ?? '4010'),
        studentId,
        deferred: body.deferred === true,
      });
      if (posted?.id) await admin.from('invoices').update({ journal_id: posted.id }).eq('id', data.id);
    } catch {
      // Invoice remains available even if the chart of accounts is not initialized yet.
    }

    return NextResponse.json({ ok: true, id: data.id, invoiceNumber }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not create invoice');
  }
}
