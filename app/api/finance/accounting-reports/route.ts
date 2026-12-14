import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    if (!tenantId) return NextResponse.json({ error: 'Select an organization before generating accounting reports.' }, { status: 400 });
    const params = new URL(request.url).searchParams;
    const from = params.get('from') ?? '0001-01-01';
    const to = params.get('to') ?? '9999-12-31';

    const [accountsResult, journalsResult, tenantResult] = await Promise.all([
      admin.from('accounts').select('id,account_code,name,account_type,normal_balance,is_active').eq('tenant_id', tenantId).order('account_code'),
      admin.from('journals').select('id,journal_date').eq('tenant_id', tenantId).eq('is_posted', true).lte('journal_date', to),
      admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle(),
    ]);
    if (accountsResult.error) return NextResponse.json({ error: accountsResult.error.message }, { status: 500 });
    if (journalsResult.error) return NextResponse.json({ error: journalsResult.error.message }, { status: 500 });
    if (tenantResult.error) return NextResponse.json({ error: tenantResult.error.message }, { status: 503 });

    const accounts = (accountsResult.data ?? []) as { id: string; account_code: string | null; name: string; account_type: string; normal_balance: string; is_active: boolean | null }[];
    const journals = (journalsResult.data ?? []) as { id: string; journal_date: string }[];
    const journalDates = new Map(journals.map((journal) => [journal.id, journal.journal_date]));
    const journalIds = [...journalDates.keys()];
    const entriesResult = journalIds.length
      ? await admin.from('journal_entries').select('account_id,journal_id,base_debit,base_credit').in('journal_id', journalIds)
      : { data: [], error: null };
    if (entriesResult.error) return NextResponse.json({ error: entriesResult.error.message }, { status: 500 });

    const totals = new Map<string, { openingDebit: number; openingCredit: number; debit: number; credit: number }>();
    for (const entry of (entriesResult.data ?? []) as { account_id: string | null; journal_id: string | null; base_debit: number | null; base_credit: number | null }[]) {
      if (!entry.account_id || !entry.journal_id) continue;
      const date = journalDates.get(entry.journal_id) ?? '';
      const current = totals.get(entry.account_id) ?? { openingDebit: 0, openingCredit: 0, debit: 0, credit: 0 };
      if (date < from) {
        current.openingDebit += Number(entry.base_debit ?? 0);
        current.openingCredit += Number(entry.base_credit ?? 0);
      } else {
        current.debit += Number(entry.base_debit ?? 0);
        current.credit += Number(entry.base_credit ?? 0);
      }
      totals.set(entry.account_id, current);
    }

    const rows = accounts.map((account) => {
      const current = totals.get(account.id) ?? { openingDebit: 0, openingCredit: 0, debit: 0, credit: 0 };
      const opening = current.openingDebit - current.openingCredit;
      const closing = opening + current.debit - current.credit;
      return {
        id: account.id,
        code: account.account_code ?? '',
        name: account.name,
        type: account.account_type,
        opening,
        movementDebit: current.debit,
        movementCredit: current.credit,
        closing,
        closingDebit: Math.max(closing, 0),
        closingCredit: Math.max(-closing, 0),
      };
    }).filter((row) => Math.abs(row.opening) + Math.abs(row.movementDebit) + Math.abs(row.movementCredit) > 0.0001);

    const reportTotals = rows.reduce((sum, row) => ({
      openingDebit: sum.openingDebit + Math.max(row.opening, 0),
      openingCredit: sum.openingCredit + Math.max(-row.opening, 0),
      debit: sum.debit + row.movementDebit,
      credit: sum.credit + row.movementCredit,
      closingDebit: sum.closingDebit + row.closingDebit,
      closingCredit: sum.closingCredit + row.closingCredit,
    }), { openingDebit: 0, openingCredit: 0, debit: 0, credit: 0, closingDebit: 0, closingCredit: 0 });

    return NextResponse.json({ rows, totals: reportTotals, from, to, baseCurrencyCode: tenantResult.data?.base_currency_code ?? 'AFN' });
  } catch (error: unknown) {
    return dashboardError(error, 'Could not prepare accounting reports');
  }
}
