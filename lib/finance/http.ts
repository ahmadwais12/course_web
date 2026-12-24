import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';

export async function requireFinanceTenant() {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth;
  if (!auth.session.tenantId) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Select an organization before using finance.' }, { status: 400 }),
    };
  }
  return auth;
}

export function financeError(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return dashboardError(error, fallback);
}

export async function tenantBaseCurrency(
  admin: { from: (table: string) => { select: (cols: string) => { eq: (col: string, val: string) => { maybeSingle: () => Promise<{ data: { base_currency_code?: string } | null }> } } } },
  tenantId: string
) {
  const { data } = await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
  return data?.base_currency_code || 'AFN';
}
