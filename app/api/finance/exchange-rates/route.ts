import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { isPositiveDecimal8, normalizeDecimal8 } from '@/lib/money';

const CURRENCY = /^[A-Z]{3}$/;
const DECIMAL_8 = /^\d{1,16}(?:\.\d{1,8})?$/;
const FINANCE_ROLES = new Set(['admin', 'accountant', 'finance_manager']);

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, role } = auth.session;
    if (!tenantId || !FINANCE_ROLES.has(role)) {
      return NextResponse.json({ error: 'Finance administrator access is required.' }, { status: 403 });
    }

    const params = new URL(request.url).searchParams;
    const from = params.get('from')?.trim().toUpperCase();
    const to = params.get('to')?.trim().toUpperCase();
    const date = params.get('date') || new Date().toISOString().slice(0, 10);
    const parsedRateDate = /^\\d{4}-\\d{2}-\\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null;
    if (!parsedRateDate || Number.isNaN(parsedRateDate.valueOf()) || parsedRateDate.toISOString().slice(0, 10) !== date) {
      return NextResponse.json({ error: 'A valid exchange-rate date is required.' }, { status: 400 });
    }
    if (from && to) {
      if (!CURRENCY.test(from) || !CURRENCY.test(to) || from === to) return NextResponse.json({ error: 'Invalid currency pair.' }, { status: 400 });
      const { data: matchingRate, error: matchingRateError } = await admin
        .from('tenant_exchange_rates')
        .select('rate, effective_date, source')
        .eq('tenant_id', tenantId)
        .eq('from_currency', from)
        .eq('to_currency', to)
        .lte('effective_date', date)
        .order('effective_date', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (matchingRateError) return NextResponse.json({ error: matchingRateError.message }, { status: 500 });
      return NextResponse.json({ rate: matchingRate?.rate ?? null, effectiveDate: matchingRate?.effective_date ?? null, source: matchingRate?.source ?? null, fromCurrency: from, toCurrency: to });
    }

    const [ratesResult, tenantResult] = await Promise.all([
      admin
        .from('tenant_exchange_rates')
        .select('id, from_currency, to_currency, rate, effective_date, source, notes, created_at')
        .eq('tenant_id', tenantId)
        .order('effective_date', { ascending: false })
        .limit(200),
      admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle(),
    ]);

    if (ratesResult.error) return NextResponse.json({ error: ratesResult.error.message }, { status: 500 });
    if (tenantResult.error) return NextResponse.json({ error: tenantResult.error.message }, { status: 500 });

    return NextResponse.json({
      baseCurrencyCode: tenantResult.data?.base_currency_code ?? 'AFN',
      rows: ratesResult.data ?? [],
    });
  } catch (error) {
    return dashboardError(error, 'Failed to load exchange rates');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId, role } = auth.session;
    if (!tenantId || !FINANCE_ROLES.has(role)) {
      return NextResponse.json({ error: 'Finance administrator access is required.' }, { status: 403 });
    }

    const body = await request.json() as Record<string, unknown>;
    const fromCurrency = String(body.fromCurrency ?? '').trim().toUpperCase();
    const toCurrency = String(body.toCurrency ?? '').trim().toUpperCase();
    const rateText = normalizeDecimal8(body.rate) ?? '';
    const effectiveDate = String(body.effectiveDate ?? '').trim();
    const source = String(body.source ?? '').trim().slice(0, 120) || null;
    const notes = String(body.notes ?? '').trim().slice(0, 1000) || null;

    if (!CURRENCY.test(fromCurrency) || !CURRENCY.test(toCurrency) || fromCurrency === toCurrency) {
      return NextResponse.json({ error: 'Choose two different valid three-letter currency codes.' }, { status: 400 });
    }
    if (!DECIMAL_8.test(rateText) || !isPositiveDecimal8(rateText)) {
      return NextResponse.json({ error: 'Exchange rate must be positive and have no more than 8 decimal places.' }, { status: 400 });
    }
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)
      ? new Date(`${effectiveDate}T00:00:00.000Z`)
      : null;
    if (!parsedDate || Number.isNaN(parsedDate.valueOf()) || parsedDate.toISOString().slice(0, 10) !== effectiveDate) {
      return NextResponse.json({ error: 'A valid effective date is required.' }, { status: 400 });
    }

    const { data, error } = await admin
      .from('tenant_exchange_rates')
      .upsert({
        tenant_id: tenantId,
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate: rateText,
        effective_date: effectiveDate,
        source,
        notes,
        created_by: userId,
      }, { onConflict: 'tenant_id,from_currency,to_currency,effective_date' })
      .select('id, from_currency, to_currency, rate, effective_date, source, notes, created_at')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, row: data }, { status: 201 });
  } catch (error) {
    return dashboardError(error, 'Failed to save exchange rate');
  }
}
