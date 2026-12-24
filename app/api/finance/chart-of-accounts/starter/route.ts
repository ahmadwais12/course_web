import { NextResponse } from 'next/server';
import { financeError, requireFinanceTenant } from '@/lib/finance/http';
import { initializeTenantAccounting } from '@/lib/finance/initialize';

export async function POST(request: Request) {
  try {
    const auth = await requireFinanceTenant();
    if (!auth.ok) return auth.response;
    const body = (await request.json().catch(() => ({}))) as { template?: string };
    const template = (body.template as 'COURSE_CENTER') || 'COURSE_CENTER';
    const result = await initializeTenantAccounting(
      auth.session.admin,
      auth.session.tenantId!,
      auth.session.userId,
      template
    );
    return NextResponse.json({ ok: true, created: result.createdAccounts, ...result }, { status: 201 });
  } catch (error: unknown) {
    return financeError(error, 'Could not set up institute chart of accounts');
  }
}
