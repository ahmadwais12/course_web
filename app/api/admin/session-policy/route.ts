import { NextResponse } from 'next/server';
import { requireDashboardUser, type DashboardSession } from '@/lib/dashboard-api';

const MAX_MINUTES = 365 * 24 * 60;

async function getTenant(admin: DashboardSession['admin'], tenantId: string | null) {
  const query = admin.from('tenants').select('id, settings');
  return tenantId
    ? query.eq('id', tenantId).maybeSingle()
    : query.order('created_at', { ascending: true }).limit(1).maybeSingle();
}

export async function GET() {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth.response;
  if (!['ceo', 'super_admin', 'admin'].includes(auth.session.role)) {
    return NextResponse.json({ error: 'Only administrators can manage session policy' }, { status: 403 });
  }

  const { data, error } = await getTenant(auth.session.admin, auth.session.tenantId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'No institute is available for this account' }, { status: 404 });
  const settings = data.settings as { security?: { forceLoginAfterMinutes?: unknown } } | null;
  const minutes = Number(settings?.security?.forceLoginAfterMinutes ?? 0);
  return NextResponse.json({ forceLoginAfterMinutes: Number.isInteger(minutes) && minutes > 0 ? minutes : 0 });
}

export async function PATCH(request: Request) {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth.response;
  if (!['ceo', 'super_admin', 'admin'].includes(auth.session.role)) {
    return NextResponse.json({ error: 'Only administrators can manage session policy' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({})) as { forceLoginAfterMinutes?: unknown };
  const minutes = Number(body.forceLoginAfterMinutes);
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > MAX_MINUTES) {
    return NextResponse.json({ error: `Enter a whole number of minutes from 0 to ${MAX_MINUTES}` }, { status: 400 });
  }

  const { data, error } = await getTenant(auth.session.admin, auth.session.tenantId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'No institute is available for this account' }, { status: 404 });

  const current = (data.settings ?? {}) as Record<string, unknown>;
  const security = (current.security ?? {}) as Record<string, unknown>;
  const { error: updateError } = await auth.session.admin.from('tenants').update({
    settings: { ...current, security: { ...security, forceLoginAfterMinutes: minutes } },
    updated_at: new Date().toISOString(),
  }).eq('id', data.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  return NextResponse.json({ ok: true, forceLoginAfterMinutes: minutes });
}
