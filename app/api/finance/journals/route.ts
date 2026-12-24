import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { postJournal, reverseJournal } from '@/lib/finance/engine';
import type { JournalLineInput } from '@/lib/finance/types';

type RawLine = { accountId?: unknown; description?: unknown; debit?: unknown; credit?: unknown };

const validDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    if (!tenantId) return NextResponse.json({ error: 'Select an organization before loading journals.' }, { status: 400 });
    const extended = await admin
      .from('journals')
      .select('id, journal_no, journal_date, description, reference_type, source_module, posting_kind, total_debit, total_credit, currency_code, exchange_rate, base_total_debit, status, is_posted, created_at')
      .eq('tenant_id', tenantId)
      .order('journal_date', { ascending: false })
      .limit(300);
    const fallback = extended.error
      ? await admin
          .from('journals')
          .select('id, journal_no, journal_date, description, reference_type, total_debit, total_credit, currency_code, is_posted, created_at')
          .eq('tenant_id', tenantId)
          .order('journal_date', { ascending: false })
          .limit(300)
      : extended;
    const { data, error } = fallback;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const { data: tenant } = await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
    return NextResponse.json({ rows: data ?? [], baseCurrencyCode: tenant?.base_currency_code ?? 'AFN' });
  } catch (error: unknown) {
    return dashboardError(error, 'Could not load journals');
  }
}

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
      action?: unknown;
      journalId?: unknown;
      reason?: unknown;
      status?: unknown;
    };

    if (body.action === 'reverse') {
      const journalId = String(body.journalId ?? '');
      if (!journalId) return NextResponse.json({ error: 'Journal id is required.' }, { status: 400 });
      const result = await reverseJournal(admin, tenantId, userId, journalId, String(body.reason ?? 'Correction'));
      return NextResponse.json({ ok: true, ...result });
    }

    const date = body.date;
    const description = String(body.description ?? '').trim();
    const referenceType = String(body.referenceType ?? 'journal');
    const rawLines = Array.isArray(body.lines) ? body.lines as RawLine[] : [];
    const currencyCode = String(body.currencyCode ?? 'AFN').trim().toUpperCase();
    const exchangeRate = String(body.exchangeRate ?? '1');

    if (!['journal', 'voucher:receipt', 'voucher:payment', 'voucher:journal', 'opening_balance'].includes(referenceType)) {
      return NextResponse.json({ error: 'Invalid voucher type.' }, { status: 400 });
    }
    if (!validDate(date) || !description) {
      return NextResponse.json({ error: 'A valid date and description are required.' }, { status: 400 });
    }

    const lines: JournalLineInput[] = rawLines.map((line) => ({
      accountId: String(line.accountId ?? '').trim(),
      description: String(line.description ?? description),
      debit: String(line.debit ?? '0'),
      credit: String(line.credit ?? '0'),
    }));

    const result = await postJournal(admin, {
      tenantId,
      userId,
      date,
      description,
      sourceModule: 'journal',
      postingKind: referenceType,
      referenceType,
      currencyCode,
      exchangeRate,
      status: body.status === 'draft' || body.status === 'submitted' ? body.status : 'posted',
      lines,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Could not post journal voucher';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
