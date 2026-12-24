import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { num, str } from '@/lib/portal-api';
import { addDecimal8, DECIMAL_8_PATTERN, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';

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
        total: addDecimal8(rows.map((row) => String(row.baseAmount))),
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
    const amountText = normalizeDecimal8(body.amount) ?? '';
    const amount = Number(amountText);
    const currencyCode = String(body.currencyCode ?? 'AFN').trim().toUpperCase();
    const rateText = normalizeDecimal8(body.exchangeRate ?? '1') ?? '';
    const exchangeRate = Number(rateText);
    const status = String(body.status ?? 'pending');
    const expenseDate = String(body.expenseDate ?? new Date().toISOString().slice(0, 10));

    if (!category || category.length > 80) {
      return NextResponse.json({ error: 'Expense category is required' }, { status: 400 });
    }
    if (!DECIMAL_8_PATTERN.test(amountText) || !isPositiveDecimal8(amountText) || !Number.isFinite(amount)) {
      return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currencyCode) || !DECIMAL_8_PATTERN.test(rateText) || !isPositiveDecimal8(rateText) || !Number.isFinite(exchangeRate)) {
      return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
    }
    if (!tenantId) return NextResponse.json({ error: 'Select an organization before recording an expense.' }, { status: 400 });
    const { data: tenantCurrency, error: tenantCurrencyError } = await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
    if (tenantCurrencyError || !tenantCurrency) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
    const baseCurrencyCode = tenantCurrency?.base_currency_code || 'AFN';
    if (currencyCode === baseCurrencyCode && rateText !== '1') {
      return NextResponse.json({ error: `Exchange rate must be 1 when transaction currency is the base currency (${baseCurrencyCode}).` }, { status: 400 });
    }
    if (currencyCode !== baseCurrencyCode && rateText === '1') {
      return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
    }
    const baseAmount = multiplyDecimal8(amountText, currencyCode === baseCurrencyCode ? '1' : rateText);
    const parsedExpenseDate = /^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ? new Date(`${expenseDate}T00:00:00.000Z`) : null;
    if (!parsedExpenseDate || Number.isNaN(parsedExpenseDate.valueOf()) || parsedExpenseDate.toISOString().slice(0, 10) !== expenseDate) return NextResponse.json({ error: 'A valid expense date is required.' }, { status: 400 });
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

    const expenseId = (data as { id: string } | null)?.id ?? null;
    if (expenseId && (status === 'approved' || status === 'paid')) {
      try {
        const { postExpenseJournal } = await import('@/lib/finance/integrations');
        const posted = await postExpenseJournal(admin, {
          tenantId,
          userId,
          expenseId,
          date: expenseDate,
          amount: amountText,
          currencyCode,
          exchangeRate: currencyCode === baseCurrencyCode ? '1' : rateText,
          category,
          method: str(body.paymentMethod),
          paid: status === 'paid',
        });
        if (posted?.id) await admin.from('expenses').update({ journal_id: posted.id }).eq('id', expenseId);
      } catch {
        /* expense is stored even if accounting is not initialized */
      }
    }

    return NextResponse.json({ ok: true, id: expenseId }, { status: 201 });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to create expense');
  }
}
