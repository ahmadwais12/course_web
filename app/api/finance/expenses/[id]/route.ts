import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { str } from '@/lib/portal-api';

type Ctx = { params: Promise<{ id: string }> };

const STATUSES = new Set(['pending', 'approved', 'rejected', 'paid']);

const MONEY_8 = /^\\d{1,16}(?:\\.\\d{1,8})?$/;

function multiplyDecimal8(left: string, right: string): string {
  const parse = (value: string) => {
    const [whole, fraction = ''] = value.split('.');
    return { digits: `${whole}${fraction}`.replace(/^0+(?=\\d)/, ''), scale: fraction.length };
  };
  const a = parse(left);
  const b = parse(right);
  const result = Array(a.digits.length + b.digits.length).fill(0) as number[];
  for (let i = a.digits.length - 1; i >= 0; i -= 1) {
    for (let j = b.digits.length - 1; j >= 0; j -= 1) {
      result[i + j + 1] += Number(a.digits[i]) * Number(b.digits[j]);
    }
  }
  for (let i = result.length - 1; i > 0; i -= 1) {
    const carry = Math.floor(result[i] / 10);
    result[i] %= 10;
    result[i - 1] += carry;
  }
  let product = result.join('').replace(/^0+(?=\\d)/, '');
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
  const whole = product.slice(0, -8).replace(/^0+(?=\\d)/, '');
  const fraction = product.slice(-8).replace(/0+$/, '');
  return fraction ? `${whole || '0'}.${fraction}` : (whole || '0');
}



export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { id } = await params;

    const body = (await request.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if ('amount' in body || 'currencyCode' in body || 'exchangeRate' in body) {
      let currentQuery = admin.from('expenses').select('amount, currency_code, exchange_rate, base_amount, base_currency_code').eq('id', id);
      if (tenantId) currentQuery = currentQuery.eq('tenant_id', tenantId);
      const { data: current, error: currentError } = await currentQuery.maybeSingle();
      if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
      if (!current) return NextResponse.json({ error: 'Expense not found' }, { status: 404 });

      const amountText = String(body.amount ?? current.amount ?? '').trim();
      const currencyCode = String(body.currencyCode ?? current.currency_code ?? 'AFN').trim().toUpperCase();
      const rateText = String(body.exchangeRate ?? current.exchange_rate ?? '1').trim();
      const baseCurrencyCode = String(current.base_currency_code ?? 'AFN').toUpperCase();
      const amount = Number(amountText);
      const rate = Number(rateText);
      if (!MONEY_8.test(amountText) || !Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
      }
      if (!/^[A-Z]{3}$/.test(currencyCode) || !MONEY_8.test(rateText) || !Number.isFinite(rate) || rate <= 0) {
        return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
      }
      if (currencyCode === baseCurrencyCode && rate !== 1) {
        return NextResponse.json({ error: `Exchange rate must be 1 when transaction currency is ${baseCurrencyCode}.` }, { status: 400 });
      }
      if (currencyCode !== baseCurrencyCode && rate === 1) {
        return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
      }
      patch.amount = amountText;
      patch.currency_code = currencyCode;
      patch.exchange_rate = currencyCode === baseCurrencyCode ? '1' : rateText;
      patch.base_amount = multiplyDecimal8(amountText, currencyCode === baseCurrencyCode ? '1' : rateText);
      patch.base_currency_code = baseCurrencyCode;
    }

    if ('category' in body) {
      const category = String(body.category ?? '').trim();
      if (!category || category.length > 80) {
        return NextResponse.json({ error: 'Expense category is required' }, { status: 400 });
      }
      patch.category = category;
    }

    if ('status' in body) {
      const status = String(body.status ?? '');
      if (!STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid expense status' }, { status: 400 });
      }
      patch.status = status;
    }
    if ('expenseDate' in body) {
      patch.expense_date = String(body.expenseDate ?? '') || null;
    }
    if ('subcategory' in body) patch.subcategory = str(body.subcategory);
    if ('description' in body) patch.description = str(body.description);
    if ('vendor' in body) patch.vendor = str(body.vendor);
    if ('invoiceNumber' in body) patch.invoice_number = str(body.invoiceNumber);
    if ('paymentMethod' in body) patch.payment_method = str(body.paymentMethod);
    if ('notes' in body) patch.notes = str(body.notes);

    let query = admin.from('expenses').update(patch).eq('id', id);
    if (tenantId) query = query.eq('tenant_id', tenantId);
    const { data, error } = await query.select('id').maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ error: 'Expense not found' }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to update expense');
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { id } = await params;

    let query = admin.from('expenses').delete().eq('id', id);
    if (tenantId) query = query.eq('tenant_id', tenantId);
    const { error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to delete expense');
  }
}
