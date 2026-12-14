import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { num, str } from '@/lib/portal-api';

type ExpenseRow = {
  id: string;
  category: string;
  subcategory: string | null;
  amount: number | null;
  currency_code: string | null;
  exchange_rate: number | null;
  base_amount: number | null;
  base_currency_code: string | null;
  expense_date: string | null;
  description: string | null;
  vendor: string | null;
  invoice_number: string | null;
  status: string | null;
  payment_method: string | null;
  notes: string | null;
  created_at: string | null;
};

const STATUSES = new Set(['pending', 'approved', 'rejected', 'paid']);

function multiplyDecimal8(left: string, right: string): string {
  const parse = (value: string) => {
    const [whole, fraction = ''] = value.split('.');
    return { digits: `${whole}${fraction}`.replace(/^0+(?=\d)/, ''), scale: fraction.length };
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
  let product = result.join('').replace(/^0+(?=\d)/, '');
  const scale = a.scale + b.scale;
  if (scale > 8) {
    const cut = product.length - (scale - 8);
    const roundDigit = cut >= 0 ? Number(product[cut] ?? '0') : 0;
    product = cut > 0 ? product.slice(0, cut) : '0';
    if (roundDigit >= 5) {
      const digits = product.split('');
      let index = digits.length - 1;
      while (index >= 0 && digits[index] === '9') {
        digits[index] = '0';
        index -= 1;
      }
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

const MONEY_8 = /^\d{1,16}(?:\.\d{1,8})?$/;


export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const query = admin
      .from('expenses')
      .select(
        'id, category, subcategory, amount, currency_code, exchange_rate, base_amount, base_currency_code, expense_date, description, vendor, invoice_number, status, payment_method, notes, created_at'
      )
      .order('expense_date', { ascending: false });
    const [expenseResult, tenantResult] = await Promise.all([
      tenantId ? query.eq('tenant_id', tenantId) : query,
      tenantId ? admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle() : Promise.resolve({ data: null, error: null }),
    ]);
    const { data, error } = expenseResult;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (tenantResult.error) {
      return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
    }

    const rows = ((data ?? []) as ExpenseRow[]).map((row) => ({
      id: row.id,
      category: row.category,
      subcategory: str(row.subcategory),
      amount: num(row.amount),
      currencyCode: row.currency_code || 'AFN',
      exchangeRate: num(row.exchange_rate) || 1,
      baseAmount: row.base_amount == null ? num(row.amount) : num(row.base_amount),
      baseCurrencyCode: row.base_currency_code || 'AFN',
      expenseDate: row.expense_date,
      description: str(row.description),
      vendor: str(row.vendor),
      invoiceNumber: str(row.invoice_number),
      status: str(row.status) ?? 'pending',
      paymentMethod: str(row.payment_method),
      notes: str(row.notes),
      createdAt: row.created_at,
    }));

    const categories = [...new Set(rows.map((row) => row.category).filter(Boolean))].sort();

    return NextResponse.json({
      rows,
      categories,
      baseCurrencyCode: tenantResult.data?.base_currency_code ?? rows[0]?.baseCurrencyCode ?? 'AFN',
      summary: {
        total: rows.reduce((sum, row) => sum + row.baseAmount, 0),
        pending: rows.filter((row) => row.status === 'pending').length,
        approved: rows.filter((row) => row.status === 'approved').length,
      },
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load expenses');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;

    const body = (await request.json()) as Record<string, unknown>;
    const category = String(body.category ?? '').trim();
    const amountText = String(body.amount ?? '').trim();
    const amount = Number(amountText);
    const currencyCode = String(body.currencyCode ?? 'AFN').trim().toUpperCase();
    const rateText = String(body.exchangeRate ?? '1').trim();
    const exchangeRate = Number(rateText);
    const status = String(body.status ?? 'pending');
    const expenseDate = String(body.expenseDate ?? new Date().toISOString().slice(0, 10));

    if (!category || category.length > 80) {
      return NextResponse.json({ error: 'Expense category is required' }, { status: 400 });
    }
    if (!MONEY_8.test(amountText) || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currencyCode) || !MONEY_8.test(rateText) || !Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
    }
    const { data: tenantCurrency } = tenantId
      ? await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle()
      : { data: null };
    const baseCurrencyCode = tenantCurrency?.base_currency_code || 'AFN';
    if (currencyCode === baseCurrencyCode && exchangeRate !== 1) {
      return NextResponse.json({ error: `Exchange rate must be 1 when transaction currency is the base currency (${baseCurrencyCode}).` }, { status: 400 });
    }
    if (currencyCode !== baseCurrencyCode && exchangeRate === 1) {
      return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
    }
    const baseAmount = multiplyDecimal8(amountText, currencyCode === baseCurrencyCode ? '1' : rateText);
    if (!STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid expense status' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const { data, error } = await admin
      .from('expenses')
      .insert({
        tenant_id: tenantId,
        category,
        subcategory: str(body.subcategory),
        amount: amountText,
        currency_code: currencyCode,
        exchange_rate: currencyCode === baseCurrencyCode ? '1' : rateText,
        base_amount: baseAmount,
        base_currency_code: baseCurrencyCode,
        expense_date: expenseDate,
        description: str(body.description),
        vendor: str(body.vendor),
        vendor_contact: str(body.vendorContact),
        invoice_number: str(body.invoiceNumber),
        status,
        payment_method: str(body.paymentMethod),
        notes: str(body.notes),
        created_by: userId,
        created_at: now,
        updated_at: now,
      })
      .select('id')
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: (data as { id: string } | null)?.id ?? null }, { status: 201 });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to create expense');
  }
}
