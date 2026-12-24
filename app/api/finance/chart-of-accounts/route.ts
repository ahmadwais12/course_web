import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { num, str } from '@/lib/portal-api';

type AccountRow = {
  id: string;
  account_code: string | null;
  name: string;
  name_dr: string | null;
  account_type: string;
  account_class: string | null;
  account_group: string | null;
  normal_balance: string;
  description: string | null;
  is_active: boolean | null;
  is_group_account: boolean | null;
  is_posting_account: boolean | null;
  allow_reconciliation: boolean | null;
  currency_code: string | null;
  parent_account_id: string | null;
  display_order: number | null;
};

const TYPES = new Set(['asset', 'liability', 'equity', 'income', 'expense']);
const BALANCES = new Set(['debit', 'credit']);

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const extendedSelect =
      'id, account_code, name, name_dr, account_type, account_class, account_group, normal_balance, description, is_active, is_group_account, is_posting_account, allow_reconciliation, currency_code, parent_account_id, display_order';
    const legacySelect =
      'id, account_code, name, account_type, normal_balance, description, is_active, parent_account_id, display_order';
    const extendedQuery = admin.from('accounts').select(extendedSelect).order('display_order').order('account_code');
    const extendedResult = await (tenantId ? extendedQuery.eq('tenant_id', tenantId) : extendedQuery);
    let data: unknown = extendedResult.data;
    let error = extendedResult.error;
    if (error) {
      const legacyQuery = admin.from('accounts').select(legacySelect).order('display_order').order('account_code');
      const legacyResult = await (tenantId ? legacyQuery.eq('tenant_id', tenantId) : legacyQuery);
      data = legacyResult.data;
      error = legacyResult.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows = ((data ?? []) as unknown as AccountRow[]).map((row) => ({
      id: row.id,
      code: str(row.account_code),
      name: row.name,
      nameDr: str(row.name_dr),
      type: row.account_class || row.account_type,
      group: str(row.account_group),
      normalBalance: row.normal_balance,
      description: str(row.description),
      isActive: row.is_active !== false,
      isGroup: row.is_group_account === true,
      isPosting: row.is_posting_account !== false && row.is_group_account !== true,
      allowReconciliation: row.allow_reconciliation === true,
      currencyCode: str(row.currency_code),
      parentId: row.parent_account_id,
      displayOrder: num(row.display_order),
    }));

    return NextResponse.json({
      rows,
      summary: {
        accounts: rows.length,
        assets: rows.filter((row) => row.type === 'asset').length,
        liabilities: rows.filter((row) => row.type === 'liability').length,
        income: rows.filter((row) => row.type === 'income').length,
        expenses: rows.filter((row) => row.type === 'expense').length,
      },
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load chart of accounts');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name ?? '').trim();
    const type = String(body.type ?? '');
    const normalBalance = String(body.normalBalance ?? '');
    const code = String(body.accountCode ?? '').trim();

    if (!name || name.length > 120) {
      return NextResponse.json({ error: 'Account name is required' }, { status: 400 });
    }
    if (!TYPES.has(type)) {
      return NextResponse.json({ error: 'Invalid account type' }, { status: 400 });
    }
    if (!BALANCES.has(normalBalance)) {
      return NextResponse.json({ error: 'Invalid normal balance' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const { data, error } = await admin
      .from('accounts')
      .insert({
        tenant_id: tenantId,
        account_code: code || null,
        name,
        account_type: type,
        normal_balance: normalBalance,
        description: str(body.description),
        name_dr: str(body.nameDr),
        account_class: type,
        is_group_account: body.isGroup === true,
        is_posting_account: body.isGroup === true ? false : body.isPosting !== false,
        allow_reconciliation: body.allowReconciliation === true,
        currency_code: str(body.currencyCode),
        is_system: false,
        is_active: body.isActive !== false,
        parent_account_id: str(body.parentId),
        display_order: Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : 0,
        created_at: now,
        updated_at: now,
      })
      .select('id')
      .maybeSingle();

    if (error && /name_dr|account_class|is_group_account|is_posting_account|allow_reconciliation|currency_code/i.test(error.message)) {
      const retry = await admin
        .from('accounts')
        .insert({
          tenant_id: tenantId,
          account_code: code || null,
          name,
          account_type: type,
          normal_balance: normalBalance,
          description: str(body.description),
          is_system: false,
          is_active: body.isActive !== false,
          parent_account_id: str(body.parentId),
          display_order: Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : 0,
          created_at: now,
          updated_at: now,
        })
        .select('id')
        .maybeSingle();
      if (retry.error) return NextResponse.json({ error: retry.error.message }, { status: 500 });
      return NextResponse.json({ ok: true, id: (retry.data as { id: string } | null)?.id ?? null }, { status: 201 });
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: (data as { id: string } | null)?.id ?? null }, { status: 201 });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to create account');
  }
}
