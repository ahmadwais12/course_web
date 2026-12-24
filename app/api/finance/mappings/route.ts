import { NextResponse } from 'next/server';
import { financeError, requireFinanceTenant } from '@/lib/finance/http';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const [{ data: mappings, error }, { data: accounts }] = await Promise.all([
      admin.from('account_mappings').select('*').eq('tenant_id', tenantId!).order('category').order('transaction_type'),
      admin.from('accounts').select('id, account_code, name, is_active, is_posting_account, is_group_account').eq('tenant_id', tenantId!).order('account_code'),
    ]);
    const accountRows = accounts ?? (
      await admin.from('accounts').select('id, account_code, name, is_active').eq('tenant_id', tenantId!).order('account_code')
    ).data;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({
      rows: mappings ?? [],
      accounts: (accountRows ?? []).filter((row: { is_group_account?: boolean; is_posting_account?: boolean; is_active?: boolean }) => row.is_active !== false && row.is_group_account !== true && row.is_posting_account !== false),
    });
  } catch (error) {
    return financeError(error, 'Could not load account mappings');
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, userId } = auth.session;
    const body = (await request.json()) as { id?: string; debitAccountId?: string; creditAccountId?: string; isActive?: boolean };
    if (!body.id) return NextResponse.json({ error: 'Mapping id is required.' }, { status: 400 });

    const accountIds = [body.debitAccountId, body.creditAccountId].filter(Boolean) as string[];
    if (accountIds.length) {
      const { data: accounts } = await admin
        .from('accounts')
        .select('id, is_active, is_posting_account, is_group_account')
        .eq('tenant_id', tenantId!)
        .in('id', accountIds);
      for (const account of (accounts ?? []) as { is_active: boolean | null; is_posting_account: boolean | null; is_group_account: boolean | null }[]) {
        if (account.is_active === false || account.is_group_account || account.is_posting_account === false) {
          return NextResponse.json({ error: 'Mappings must use active posting accounts.' }, { status: 400 });
        }
      }
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.debitAccountId) patch.debit_account_id = body.debitAccountId;
    if (body.creditAccountId) patch.credit_account_id = body.creditAccountId;
    if ('isActive' in body) patch.is_active = body.isActive !== false;
    const { error } = await admin.from('account_mappings').update(patch).eq('id', body.id).eq('tenant_id', tenantId!);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await admin.from('accounting_audit_logs').insert({
      tenant_id: tenantId,
      actor_id: userId,
      action: 'mapping_updated',
      entity_type: 'account_mapping',
      entity_id: body.id,
      details: patch,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return financeError(error, 'Could not update mapping');
  }
}
