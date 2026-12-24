import { NextResponse } from 'next/server';
import { financeError, requireFinanceTenant, tenantBaseCurrency } from '@/lib/finance/http';

const TABLES: Record<string, { table: string; order: string }> = {
  'cost-centers': { table: 'cost_centers', order: 'code' },
  taxes: { table: 'tax_rates', order: 'name' },
  budgets: { table: 'finance_budgets', order: 'created_at' },
  currencies: { table: 'finance_currencies', order: 'code' },
  'fixed-assets': { table: 'finance_fixed_assets', order: 'asset_code' },
  settings: { table: 'tenant_accounting_settings', order: 'updated_at' },
  'budget-lines': { table: 'finance_budget_lines', order: 'created_at' },
  audit: { table: 'accounting_audit_logs', order: 'created_at' },
  payables: { table: 'expenses', order: 'expense_date' },
  customers: { table: 'invoices', order: 'issue_date' },
};

export async function GET(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const kind = new URL(request.url).searchParams.get('kind') ?? '';
    const spec = TABLES[kind];
    if (!spec) return NextResponse.json({ error: 'Unknown register.' }, { status: 400 });
    let query = admin.from(spec.table).select('*').order(spec.order, { ascending: false }).limit(300);
    if (spec.table !== 'tenant_accounting_settings') query = query.eq('tenant_id', tenantId!);
    else query = query.eq('tenant_id', tenantId!);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ rows: data ?? [], baseCurrencyCode: await tenantBaseCurrency(admin as never, tenantId!) });
  } catch (error) {
    return financeError(error, 'Could not load finance register');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as Record<string, unknown>;
    const kind = String(body.kind ?? '');
    if (kind === 'cost-centers') {
      const { error } = await admin.from('cost_centers').insert({ tenant_id: tenantId, code: String(body.code ?? '').trim(), name: String(body.name ?? '').trim(), is_active: true });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else if (kind === 'taxes') {
      const { error } = await admin.from('tax_rates').insert({ tenant_id: tenantId, name: String(body.name ?? '').trim(), rate: String(body.rate ?? '0'), tax_type: String(body.taxType ?? 'output'), jurisdiction: String(body.jurisdiction ?? ''), is_active: true });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else if (kind === 'budgets') {
      const { data, error } = await admin.from('finance_budgets').insert({ tenant_id: tenantId, name: String(body.name ?? '').trim(), fiscal_year: String(body.fiscalYear ?? ''), period_type: String(body.periodType ?? 'annual'), status: 'draft', created_by: userId }).select('id').single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      if (body.accountId && body.amount) {
        await admin.from('finance_budget_lines').insert({ tenant_id: tenantId, budget_id: data.id, account_id: String(body.accountId), period_month: body.periodMonth ? Number(body.periodMonth) : null, amount: String(body.amount) });
      }
    } else if (kind === 'currencies') {
      const { error } = await admin.from('finance_currencies').insert({ tenant_id: tenantId, code: String(body.code ?? '').toUpperCase(), name: String(body.name ?? ''), symbol: String(body.symbol ?? ''), decimal_precision: Number(body.decimalPrecision ?? 2), is_active: true });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else if (kind === 'fixed-assets') {
      const { error } = await admin.from('finance_fixed_assets').insert({
        tenant_id: tenantId,
        asset_code: String(body.assetCode ?? '').trim(),
        name: String(body.name ?? '').trim(),
        category: String(body.category ?? ''),
        acquisition_date: String(body.acquisitionDate ?? new Date().toISOString().slice(0, 10)),
        cost: String(body.cost ?? '0'),
        residual_value: String(body.residualValue ?? '0'),
        useful_life_months: Number(body.usefulLifeMonths ?? 60),
        status: 'active',
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else if (kind === 'settings') {
      const { error } = await admin.from('tenant_accounting_settings').upsert({
        tenant_id: tenantId,
        require_journal_approval: body.requireJournalApproval === true,
        approval_threshold: String(body.approvalThreshold ?? '0'),
        updated_at: new Date().toISOString(),
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    } else {
      return NextResponse.json({ error: 'Unknown register.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not save finance register');
  }
}
