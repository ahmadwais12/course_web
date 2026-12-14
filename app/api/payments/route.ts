import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { notifyGuardiansForStudent } from '@/lib/guardian-notify';
import { loadUserAbilities } from '@/lib/abilities-server';
import { randomUUID } from 'crypto';

const MONEY_8 = /^\d{1,16}(?:\.\d{1,8})?$/;

function multiplyDecimal8(left: string, right: string): string {
  const parse = (value: string) => {
    const [whole, fraction = ''] = value.split('.');
    return { digits: `${whole}${fraction}`.replace(/^0+(?=\d)/, ''), scale: fraction.length };
  };
  const a = parse(left);
  const b = parse(right);
  const result = Array(a.digits.length + b.digits.length).fill(0) as number[];
  for (let i = a.digits.length - 1; i >= 0; i -= 1) {
    for (let j = b.digits.length - 1; j >= 0; j -= 1) result[i + j + 1] += Number(a.digits[i]) * Number(b.digits[j]);
  }
  for (let i = result.length - 1; i > 0; i -= 1) {
    const carry = Math.floor(result[i] / 10);
    result[i] %= 10;
    result[i - 1] += carry;
  }
  let product = result.join('').replace(/^0+(?=\d)/, '');
  const scale = a.scale + b.scale;
  if (scale > 8) {
    const cut = product.length - (scale - 8);
    const roundDigit = cut >= 0 ? Number(product[cut] ?? '0') : 0;
    product = cut > 0 ? product.slice(0, cut) : '0';
    if (roundDigit >= 5) {
      const digits = product.split('');
      let index = digits.length - 1;
      while (index >= 0 && digits[index] === '9') { digits[index] = '0'; index -= 1; }
      if (index >= 0) digits[index] = String(Number(digits[index]) + 1);
      else digits.unshift('1');
      product = digits.join('');
    }
  }
  const finalScale = Math.min(scale, 8);
  if (finalScale < 8) product += '0'.repeat(8 - finalScale);
  product = product.padStart(9, '0');
  const whole = product.slice(0, -8).replace(/^0+(?=\d)/, '');
  const fraction = product.slice(-8).replace(/0+$/, '');
  return fraction ? `${whole || '0'}.${fraction}` : (whole || '0');
}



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
    const tenantId = profileTenantId ?? (typeof body.tenant_id === 'string' ? body.tenant_id : null);
    if (!tenantId) return NextResponse.json({ error: 'Select an organization for this payment' }, { status: 400 });

    const studentId = String(body.student_id ?? body.studentId ?? '').trim();
    const amountText = String(body.amount ?? '').trim();
    const amount = Number(amountText);
    const currencyCode = String(body.currency_code ?? body.currencyCode ?? 'AFN').trim().toUpperCase();
    const exchangeRateText = String(body.exchange_rate ?? body.exchangeRate ?? '1').trim();
    const exchangeRate = Number(exchangeRateText);
    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }
    if (!MONEY_8.test(amountText) || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currencyCode) || !MONEY_8.test(exchangeRateText) || !Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
    }
    const { data: tenantCurrency, error: tenantCurrencyError } = await admin
      .from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
    if (tenantCurrencyError) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
    const baseCurrencyCode = tenantCurrency?.base_currency_code || 'AFN';
    if (currencyCode === baseCurrencyCode && exchangeRate !== 1) {
      return NextResponse.json({ error: `Exchange rate must be 1 for base currency ${baseCurrencyCode}.` }, { status: 400 });
    }
    if (currencyCode !== baseCurrencyCode && exchangeRate === 1) {
      return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
    }
    const baseAmount = multiplyDecimal8(amountText, currencyCode === baseCurrencyCode ? '1' : exchangeRateText);

    const paymentDate = String(body.payment_date ?? body.paymentDate ?? new Date().toISOString().slice(0, 10)).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) || Number.isNaN(Date.parse(paymentDate))) {
      return NextResponse.json({ error: 'A valid payment date is required' }, { status: 400 });
    }
    const paymentNumber = `PAY-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
    const method = String(body.payment_method ?? body.paymentMethod ?? 'cash').toLowerCase();
    if (!['cash', 'bank', 'hesabpay', 'card', 'transfer'].includes(method)) {
      return NextResponse.json({ error: 'Unsupported payment method' }, { status: 400 });
    }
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
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Legacy denormalized total; reconciliation with ledger is still required.
    const { data: student } = await admin
      .from('students')
      .select('id, full_name, paid_amount')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    const isSettledImmediately = ['cash', 'bank'].includes(method);
    if (student && isSettledImmediately) {
      const paid = Number((student as { paid_amount?: number | null }).paid_amount ?? 0) + Number(baseAmount);
      const { error: totalError } = await admin
        .from('students')
        .update({ paid_amount: paid })
        .eq('id', studentId)
        .eq('tenant_id', tenantId);
      if (totalError) {
        // The payment row remains the source of truth; report a reconciliation
        // warning instead of silently pretending the denormalized total changed.
        return NextResponse.json(
          { ok: true, id: data.id, warning: 'Payment recorded; student balance summary requires reconciliation' },
          { status: 201 }
        );
      }
    }

    try {
      const name = (student as { full_name?: string | null } | null)?.full_name || 'Student';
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
