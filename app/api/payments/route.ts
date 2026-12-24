import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { notifyGuardiansForStudent } from '@/lib/guardian-notify';
import { loadUserAbilities } from '@/lib/abilities-server';
import { newId } from '@/lib/id';
import { DECIMAL_8_PATTERN, compareDecimal8, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8, subtractDecimal8 } from '@/lib/money';


export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, isPlatformUser, role, userId } = auth.session;
    if (!isPlatformUser && role !== 'admin') {
      const permission = await loadUserAbilities(admin, userId);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify payment permissions' }, { status: 503 });
      if (!permission.abilities.some((name) => ['payments.view', 'finance.view'].includes(name))) {
        return NextResponse.json({ error: 'Payment viewing permission required' }, { status: 403 });
      }
    }
    let query = admin
      .from('payments')
      .select('id, payment_number, amount, currency_code, exchange_rate, base_amount, base_currency_code, payment_method, payment_date, payment_type, status, student_id, tenant_id')
      .order('payment_date', { ascending: false })
      .limit(100);
    if (!isPlatformUser && tenantId) query = query.eq('tenant_id', tenantId);
    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data ?? []);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch payments';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Record a student payment and notify linked guardians (payment received). */
export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId: profileTenantId, role, isPlatformUser, userId } = auth.session;
    const body = await request.json();
    if (!isPlatformUser && role !== 'admin') {
      const permission = await loadUserAbilities(admin, userId);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify payment permissions' }, { status: 503 });
      if (!permission.abilities.some((name) => ['payments.create', 'payments.collect'].includes(name))) {
        return NextResponse.json({ error: 'Payment entry permission required' }, { status: 403 });
      }
    }
    const tenantId = profileTenantId ?? (isPlatformUser && typeof body.tenant_id === 'string' ? body.tenant_id : null);
    if (!tenantId) return NextResponse.json({ error: 'Select an organization for this payment' }, { status: 400 });

    const studentId = String(body.student_id ?? body.studentId ?? '').trim();
    const amountText = normalizeDecimal8(body.amount) ?? '';
    const amount = Number(amountText);
    const currencyCode = String(body.currency_code ?? body.currencyCode ?? 'AFN').trim().toUpperCase();
    const exchangeRateText = normalizeDecimal8(body.exchange_rate ?? body.exchangeRate ?? '1') ?? '';
    const exchangeRate = Number(exchangeRateText);
    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }
    if (!DECIMAL_8_PATTERN.test(amountText) || !isPositiveDecimal8(amountText) || !Number.isFinite(amount)) {
      return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currencyCode) || !DECIMAL_8_PATTERN.test(exchangeRateText) || !isPositiveDecimal8(exchangeRateText) || !Number.isFinite(exchangeRate)) {
      return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
    }
    const { data: tenantCurrency, error: tenantCurrencyError } = await admin
      .from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
    if (tenantCurrencyError) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
    if (!tenantCurrency) return NextResponse.json({ error: 'Organization not found.' }, { status: 404 });
    const baseCurrencyCode = tenantCurrency?.base_currency_code || 'AFN';
    if (currencyCode === baseCurrencyCode && compareDecimal8(exchangeRateText, '1') !== 0) {
      return NextResponse.json({ error: `Exchange rate must be 1 for base currency ${baseCurrencyCode}.` }, { status: 400 });
    }
    if (currencyCode !== baseCurrencyCode && compareDecimal8(exchangeRateText, '1') === 0) {
      return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
    }
    const baseAmount = multiplyDecimal8(amountText, currencyCode === baseCurrencyCode ? '1' : exchangeRateText);

    const paymentDate = String(body.payment_date ?? body.paymentDate ?? new Date().toISOString().slice(0, 10)).slice(0, 10);
    const parsedPaymentDate = /^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ? new Date(`${paymentDate}T00:00:00.000Z`) : null;
    if (!parsedPaymentDate || Number.isNaN(parsedPaymentDate.valueOf()) || parsedPaymentDate.toISOString().slice(0, 10) !== paymentDate) {
      return NextResponse.json({ error: 'A valid payment date is required' }, { status: 400 });
    }
    const invoiceId = typeof body.invoice_id === 'string' && body.invoice_id.trim() ? body.invoice_id.trim() : null;
    let invoiceCurrencyCode: string | null = null;
    let invoiceExchangeRate: string | null = null;
    let invoiceBaseAmount: string | null = null;
    if (invoiceId) {
      const { data: invoice, error: invoiceError } = await admin.from('invoices').select('id, base_amount, base_paid_amount, base_outstanding_amount, currency_code, exchange_rate').eq('id', invoiceId).eq('tenant_id', tenantId).eq('student_id', studentId).maybeSingle();
      if (invoiceError) return NextResponse.json({ error: 'Unable to verify the selected invoice.' }, { status: 503 });
      if (!invoice) return NextResponse.json({ error: 'The selected invoice does not belong to this student and organization.' }, { status: 400 });
      const calculatedOutstanding = subtractDecimal8(String(invoice.base_amount ?? '0'), String(invoice.base_paid_amount ?? '0'));
      const invoiceOutstanding = normalizeDecimal8(invoice.base_outstanding_amount) ?? (calculatedOutstanding.startsWith('-') ? '0' : calculatedOutstanding);
      if (!isPositiveDecimal8(invoiceOutstanding)) return NextResponse.json({ error: 'The selected invoice has no outstanding balance.' }, { status: 400 });
      if (compareDecimal8(baseAmount, invoiceOutstanding) > 0) return NextResponse.json({ error: 'Payment amount exceeds the invoice outstanding balance in the organization base currency.' }, { status: 400 });
      invoiceCurrencyCode = invoice.currency_code ?? 'AFN';
      invoiceExchangeRate = String(invoice.exchange_rate ?? '1');
      invoiceBaseAmount = invoiceOutstanding;
    }
    const paymentNumber = `PAY-${newId().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
    const method = String(body.payment_method ?? body.paymentMethod ?? 'cash').toLowerCase();
    if (!['cash', 'bank', 'hesabpay', 'card', 'transfer'].includes(method)) {
      return NextResponse.json({ error: 'Unsupported payment method' }, { status: 400 });
    }
    const isSettledImmediately = !['hesabpay', 'card', 'transfer'].includes(method);
    const { data: studentRecord, error: studentLookupError } = await admin
      .from('students')
      .select('id, full_name')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (studentLookupError) return NextResponse.json({ error: 'Unable to verify student organization' }, { status: 503 });
    if (!studentRecord) return NextResponse.json({ error: 'Student not found in this organization' }, { status: 404 });

    const payload: Record<string, unknown> = {
      tenant_id: tenantId,
      student_id: studentId,
      invoice_id: invoiceId,
      payment_number: paymentNumber,
      amount: amountText,
      currency_code: currencyCode,
      exchange_rate: currencyCode === baseCurrencyCode ? '1' : exchangeRateText,
      base_amount: baseAmount,
      base_currency_code: baseCurrencyCode,
      payment_method: method,
      payment_type: body.payment_type || body.paymentType || 'fee',
      payment_date: paymentDate,
      // Browser input cannot mark an online payment as settled. Gateway confirmation is webhook-only.
      status: ['hesabpay', 'card', 'transfer'].includes(method) ? 'pending' : 'completed',
      reference_number: body.reference_number || body.referenceNumber || null,
      notes: body.notes || null,
    };

    const { data, error } = await admin.from('payments').insert(payload).select('id, amount, currency_code, exchange_rate, base_amount, base_currency_code').single();
    if (error) {
      if (error.message.toLowerCase().includes('remaining invoice balance')) {
        return NextResponse.json({ error: 'Another payment has already reduced this invoice balance. Refresh and enter the remaining amount.' }, { status: 409 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Database triggers maintain invoice and student base-currency balances from posted payments.
    if (payload.status === 'completed') {
      try {
        const { postStudentPaymentJournal } = await import('@/lib/finance/integrations');
        const posted = await postStudentPaymentJournal(admin, {
          tenantId,
          userId,
          paymentId: data.id,
          date: paymentDate,
          amount: amountText,
          currencyCode,
          exchangeRate: currencyCode === baseCurrencyCode ? '1' : exchangeRateText,
          method,
          paymentType: String(payload.payment_type ?? 'fee'),
          studentId,
          invoiceId,
          invoiceCurrencyCode,
          invoiceExchangeRate,
          invoiceBaseAmount,
        });
        if (posted?.id) {
          await admin.from('payments').update({ journal_id: posted.id }).eq('id', data.id);
          if (invoiceId) {
            await admin.from('payment_allocations').insert({
              tenant_id: tenantId,
              payment_id: data.id,
              invoice_id: invoiceId,
              amount: amountText,
              base_amount: baseAmount,
            });
          }
        }
      } catch {
        /* keep the operational payment even if accounting is not initialized */
      }
    }

    try {
      const name = studentRecord.full_name || 'Student';
      await notifyGuardiansForStudent({
        admin,
        studentId,
        channel: 'payment',
        title: isSettledImmediately ? 'Payment received' : 'Payment submitted for verification',
        message: isSettledImmediately
          ? `A payment of ${amountText} ${currencyCode} was recorded for ${name} (${paymentNumber}).`
          : `A payment of ${amountText} ${currencyCode} was submitted for ${name} (${paymentNumber}) and is awaiting verification.`,
        actionUrl: '/guardian/finance',
        data: { payment_id: data.id, amount: amountText, currency_code: currencyCode, payment_number: paymentNumber },
      });
    } catch {
      /* notification failure must not roll back a recorded payment */
    }

    return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
  } catch (error) {
    return dashboardError(error, 'Failed to record payment');
  }
}
