import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { addDecimal8, compareDecimal8, DECIMAL_8_PATTERN, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';

type RawLine = { accountId?: unknown; description?: unknown; debit?: unknown; credit?: unknown };
type ValidLine = { accountId: string; description: string; debit: string; credit: string };

const validDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    if (!tenantId) return NextResponse.json({ error: 'Select an organization before posting a journal.' }, { status: 400 });

    const body = await request.json() as {
      date?: unknown;
      description?: unknown;
      referenceType?: unknown;
      lines?: unknown;
      currencyCode?: unknown;
      exchangeRate?: unknown;
    };
    const date = body.date;
    const description = String(body.description ?? '').trim();
    const referenceType = String(body.referenceType ?? 'journal');
    const rawLines = Array.isArray(body.lines) ? body.lines as RawLine[] : [];
    const currencyCode = String(body.currencyCode ?? 'AFN').trim().toUpperCase();
    const exchangeRateText = normalizeDecimal8(body.exchangeRate ?? '1') ?? '';

    if (!['journal', 'voucher:receipt', 'voucher:payment', 'voucher:journal', 'opening_balance'].includes(referenceType)) {
      return NextResponse.json({ error: 'Invalid voucher type.' }, { status: 400 });
    }
    if (!validDate(date) || !description || rawLines.length < 2 || rawLines.length > 100) {
      return NextResponse.json({ error: 'A valid date, description, and 2–100 journal lines are required.' }, { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currencyCode) || !DECIMAL_8_PATTERN.test(exchangeRateText) || !isPositiveDecimal8(exchangeRateText)) {
      return NextResponse.json({ error: 'Choose a valid currency and a positive exchange rate with up to 8 decimals.' }, { status: 400 });
    }

    const lines: ValidLine[] = [];
    for (const line of rawLines) {
      const accountId = String(line.accountId ?? '').trim();
      const debit = normalizeDecimal8(line.debit ?? '0');
      const credit = normalizeDecimal8(line.credit ?? '0');
      if (!accountId || debit === null || credit === null) {
        return NextResponse.json({ error: 'Each journal line needs an account and valid debit/credit amounts.' }, { status: 400 });
      }
      const debitPositive = isPositiveDecimal8(debit);
      const creditPositive = isPositiveDecimal8(credit);
      if (debitPositive === creditPositive) {
        return NextResponse.json({ error: 'Each journal line must contain either a positive debit or a positive credit, not both.' }, { status: 400 });
      }
      lines.push({ accountId, description: String(line.description ?? description).trim().slice(0, 500), debit, credit });
    }

    const debit = addDecimal8(lines.map((line) => line.debit));
    const credit = addDecimal8(lines.map((line) => line.credit));
    if (compareDecimal8(debit, credit) !== 0) {
      return NextResponse.json({ error: 'Debits and credits must balance exactly before posting.' }, { status: 400 });
    }

    const { data: tenant, error: tenantError } = await admin
      .from('tenants')
      .select('settings, base_currency_code')
      .eq('id', tenantId)
      .maybeSingle();
    if (tenantError || !tenant) return NextResponse.json({ error: 'Unable to load organization finance settings.' }, { status: 503 });
    const tenantSettings = tenant as { settings?: { finance?: { fiscalYears?: { startDate: string; endDate: string; status: string }[] } }; base_currency_code?: string };
    const baseCurrencyCode = tenantSettings.base_currency_code || 'AFN';
    if (currencyCode === baseCurrencyCode && compareDecimal8(exchangeRateText, '1') !== 0) {
      return NextResponse.json({ error: `Exchange rate must be 1 for base currency ${baseCurrencyCode}.` }, { status: 400 });
    }
    if (currencyCode !== baseCurrencyCode && compareDecimal8(exchangeRateText, '1') === 0) {
      return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
    }

    const years = tenantSettings.settings?.finance?.fiscalYears ?? [];
    const fiscalYear = years.find((year) => date >= year.startDate && date <= year.endDate);
    if (!years.length) return NextResponse.json({ error: 'Configure a fiscal year before posting finance vouchers.' }, { status: 400 });
    if (referenceType === 'opening_balance' && !fiscalYear) {
      if (years.some((year) => year.status === 'Closed') && date >= years[0].startDate) {
        return NextResponse.json({ error: 'Opening balance date falls in a closed fiscal year.' }, { status: 400 });
      }
    } else if (!fiscalYear || fiscalYear.status === 'Closed') {
      return NextResponse.json({ error: fiscalYear ? 'This fiscal year is closed.' : 'The posting date is outside configured fiscal years.' }, { status: 400 });
    }

    const accountIds = [...new Set(lines.map((line) => line.accountId))];
    const { data: accounts, error: accountsError } = await admin
      .from('accounts')
      .select('id, account_code')
      .in('id', accountIds)
      .eq('tenant_id', tenantId)
      .eq('is_active', true);
    if (accountsError) return NextResponse.json({ error: accountsError.message }, { status: 500 });
    const accountRows = (accounts ?? []) as { id: string; account_code: string | null }[];
    if (accountRows.length !== accountIds.length) {
      return NextResponse.json({ error: 'One or more selected accounts are unavailable in this organization.' }, { status: 400 });
    }

    const rate = currencyCode === baseCurrencyCode ? '1' : exchangeRateText;
    const baseDebit = multiplyDecimal8(debit, rate);
    const baseCredit = multiplyDecimal8(credit, rate);
    const now = new Date().toISOString();
    const journalNo = `JV-${date.replaceAll('-', '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const { data: header, error: headerError } = await admin
      .from('journals')
      .insert({
        tenant_id: tenantId,
        journal_no: journalNo,
        journal_date: date,
        description,
        reference_type: referenceType,
        total_debit: debit,
        total_credit: credit,
        currency_code: currencyCode,
        exchange_rate: rate,
        base_currency_code: baseCurrencyCode,
        base_total_debit: baseDebit,
        base_total_credit: baseCredit,
        is_posted: true,
        posted_at: now,
        posted_by: userId,
        created_by: userId,
        created_at: now,
        updated_at: now,
      })
      .select('id')
      .single();
    if (headerError || !header) return NextResponse.json({ error: headerError?.message ?? 'Could not create voucher.' }, { status: 500 });

    const accountById = new Map(accountRows.map((account) => [account.id, account]));
    const { error: lineError } = await admin.from('journal_entries').insert(
      lines.map((line) => ({
        journal_id: header.id,
        account_id: line.accountId,
        account_code: accountById.get(line.accountId)?.account_code ?? null,
        description: line.description,
        debit: line.debit,
        credit: line.credit,
        base_debit: multiplyDecimal8(line.debit, rate),
        base_credit: multiplyDecimal8(line.credit, rate),
        user_id: userId,
        created_at: now,
      }))
    );
    if (lineError) {
      await admin.from('journals').delete().eq('id', header.id).eq('tenant_id', tenantId);
      return NextResponse.json({ error: lineError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: header.id, journalNo, debit, credit, baseDebit, baseCredit, baseCurrencyCode }, { status: 201 });
  } catch (error: unknown) {
    return dashboardError(error, 'Could not post journal voucher');
  }
}
