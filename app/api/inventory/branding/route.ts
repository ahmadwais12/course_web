import { NextResponse } from 'next/server';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { resolveStockCardBrand } from '@/lib/stock-card-branding';

/** Branding for stock cards / inventory print sheets (system vs business). */
export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;

    const brand = await resolveStockCardBrand(
      auth.session.admin,
      auth.session.role,
      auth.session.tenantId
    );
    return NextResponse.json(brand);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load branding';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
