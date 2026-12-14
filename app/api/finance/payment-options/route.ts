import { NextResponse } from 'next/server';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, isPlatformUser, role, userId } = auth.session;
    if (!tenantId) return NextResponse.json({ error: 'Select an organization before collecting payments.' }, { status: 400 });

    if (!isPlatformUser && role !== 'admin') {
      const permission = await loadUserAbilities(admin, userId);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify payment permissions.' }, { status: 503 });
      if (!permission.abilities.some((name) => ['payments.create', 'payments.collect'].includes(name))) {
        return NextResponse.json({ error: 'Payment entry permission required.' }, { status: 403 });
      }
    }

    const [studentsResult, invoicesResult, tenantResult] = await Promise.all([
      admin.from('students').select('id, full_name, student_code').eq('tenant_id', tenantId).is('deleted_at', null).order('full_name').limit(500),
      admin.from('invoices').select('id, invoice_number, student_id, total_amount, outstanding_amount, currency_code, due_date, status').eq('tenant_id', tenantId).in('status', ['pending', 'partial', 'overdue']).order('due_date').limit(500),
      admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle(),
    ]);
    if (studentsResult.error) return NextResponse.json({ error: studentsResult.error.message }, { status: 500 });
    if (invoicesResult.error) return NextResponse.json({ error: invoicesResult.error.message }, { status: 500 });
    if (tenantResult.error) return NextResponse.json({ error: tenantResult.error.message }, { status: 503 });

    return NextResponse.json({
      baseCurrencyCode: tenantResult.data?.base_currency_code ?? 'AFN',
      students: studentsResult.data ?? [],
      invoices: invoicesResult.data ?? [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load payment options';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
