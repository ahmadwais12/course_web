import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { str } from '@/lib/portal-api';
import { DECIMAL_8_PATTERN, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';

type Ctx = { params: Promise<{ id: string }> };

const STATUSES = new Set(['pending', 'approved', 'rejected', 'paid']);





export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const { id } = await params;

    const body = (await request.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if ('amount' in body || 'currencyCode' in body || 'exchangeRate' in body) {
      let currentQuery = admin.from('expenses').select('amount, currency_code, exchange_rate, base_amount, base_currency_code').eq('id', id);
      if (tenantId) currentQuery = currentQuery.eq('tenant_id', tenantId);
      const { data: current, error: currentError } = await currentQuery.maybeSingle();
      if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
      if (!current) return NextResponse.json({ error: 'Expense not found' }, { status: 404 });

      const amountText = normalizeDecimal8(body.amount ?? current.amount) ?? '';
      const currencyCode = String(body.currencyCode ?? current.currency_code ?? 'AFN').trim().toUpperCase();
      const rateText = normalizeDecimal8(body.exchangeRate ?? current.exchange_rate ?? '1') ?? '';
      const baseCurrencyCode = String(current.base_currency_code ?? 'AFN').toUpperCase();
      const amount = Number(amountText);
      const rate = Number(rateText);
      if (!DECIMAL_8_PATTERN.test(amountText) || !isPositiveDecimal8(amountText) || !Number.isFinite(amount)) {
        return NextResponse.json({ error: 'Amount must be positive and have no more than 8 decimal places.' }, { status: 400 });
      }
      if (!/^[A-Z]{3}$/.test(currencyCode) || !DECIMAL_8_PATTERN.test(rateText) || !isPositiveDecimal8(rateText) || !Number.isFinite(rate)) {
        return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate (up to 8 decimals).' }, { status: 400 });
      }
      if (currencyCode === baseCurrencyCode && rateText !== '1') {
        return NextResponse.json({ error: `Exchange rate must be 1 when transaction currency is ${baseCurrencyCode}.` }, { status: 400 });
      }
      if (currencyCode !== baseCurrencyCode && rateText === '1') {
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
      const expenseDate = String(body.expenseDate ?? '').trim();
      const parsed = /^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ? new Date(`${expenseDate}T00:00:00.000Z`) : null;
      if (!parsed || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== expenseDate) return NextResponse.json({ error: 'A valid expense date is required.' }, { status: 400 });
      patch.expense_date = expenseDate;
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

    if (patch.status === 'approved' || patch.status === 'paid') {
      try {
        let currentQuery = admin.from('expenses').select('id, category, amount, currency_code, exchange_rate, expense_date, payment_method, journal_id, tenant_id').eq('id', id);
        if (tenantId) currentQuery = currentQuery.eq('tenant_id', tenantId);
        const { data: expense } = await currentQuery.maybeSingle();
        if (expense && !expense.journal_id && expense.tenant_id) {
          const { postExpenseJournal } = await import('@/lib/finance/integrations');
          const posted = await postExpenseJournal(admin, {
            tenantId: expense.tenant_id,
            userId,
            expenseId: expense.id,
            date: String(expense.expense_date ?? new Date().toISOString().slice(0, 10)),
            amount: String(expense.amount ?? '0'),
            currencyCode: String(expense.currency_code ?? 'AFN'),
            exchangeRate: String(expense.exchange_rate ?? '1'),
            category: String(expense.category ?? 'other'),
            method: expense.payment_method,
            paid: patch.status === 'paid',
          });
          if (posted?.id) await admin.from('expenses').update({ journal_id: posted.id }).eq('id', expense.id);
        }
      } catch {
        /* keep the expense update even if posting is unavailable */
      }
    }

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
