import { NextResponse } from 'next/server';
import { dashboardError } from '@/lib/dashboard-api';
import { requireIdCardAccess } from '@/lib/id-card/access';
import { clampTemplate } from '@/lib/id-card/defaults';
import { loadIdCardTemplate, saveIdCardTemplate } from '@/lib/id-card/template-store';
import type { IdCardTemplate } from '@/lib/id-card/types';

export async function GET() {
  try {
    const access = await requireIdCardAccess('view');
    if (!access.ok) return access.response;
    const template = await loadIdCardTemplate(access.session.admin, access.session.tenantId);
    return NextResponse.json({ template });
  } catch (error) {
    return dashboardError(error, 'Failed to load ID card template');
  }
}

export async function PUT(request: Request) {
  try {
    const access = await requireIdCardAccess('edit');
    if (!access.ok) return access.response;
    const body = (await request.json().catch(() => ({}))) as { template?: Partial<IdCardTemplate> };
    const template = await saveIdCardTemplate(
      access.session.admin,
      access.session.tenantId,
      clampTemplate(body.template)
    );
    return NextResponse.json({ template });
  } catch (error) {
    return dashboardError(error, 'Failed to save ID card template');
  }
}
