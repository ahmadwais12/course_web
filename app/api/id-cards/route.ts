import { NextResponse } from 'next/server';
import { dashboardError } from '@/lib/dashboard-api';
import { requireIdCardAccess } from '@/lib/id-card/access';
import { loadIdCardPeople } from '@/lib/id-card/load-people';
import { loadIdCardTemplate } from '@/lib/id-card/template-store';

export async function GET() {
  try {
    const access = await requireIdCardAccess('view');
    if (!access.ok) return access.response;
    const { admin, tenantId, isPlatformUser } = access.session;
    const [people, template] = await Promise.all([
      loadIdCardPeople(admin, { tenantId, isPlatformUser }),
      loadIdCardTemplate(admin, tenantId),
    ]);
    return NextResponse.json({ people, template });
  } catch (error) {
    return dashboardError(error, 'Failed to load ID cards');
  }
}
