import { NextResponse } from 'next/server';
import { catalogStats } from '@/lib/finance/coa-catalog';
import { financeError, requireFinanceTenant } from '@/lib/finance/http';
import { assertTemplate, initializeTenantAccounting } from '@/lib/finance/initialize';
import { INSTITUTION_TEMPLATES } from '@/lib/finance/types';

export async function GET() {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const [{ count }, settingsResult] = await Promise.all([
      admin.from('accounts').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId!),
      admin.from('tenant_accounting_settings').select('template_code, initialized_at, require_journal_approval').eq('tenant_id', tenantId!).maybeSingle(),
    ]);
    return NextResponse.json({
      accountCount: count ?? 0,
      settings: settingsResult.error ? null : settingsResult.data ?? null,
      templates: INSTITUTION_TEMPLATES.map((code) => ({ code, ...catalogStats(code) })),
      catalog: catalogStats(),
    });
  } catch (error) {
    return financeError(error, 'Could not load accounting setup');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const body = (await request.json()) as { template?: string };
    const template = assertTemplate(String(body.template ?? 'COURSE_CENTER'));
    const result = await initializeTenantAccounting(auth.session.admin, auth.session.tenantId!, auth.session.userId, template);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    return financeError(error, 'Could not initialize accounting');
  }
}
