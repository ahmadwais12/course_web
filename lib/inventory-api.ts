import { NextResponse } from 'next/server';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { InventoryError } from '@/lib/inventory-store';

/**
 * The current inventory/assets/operations stores use shared JSON files without
 * tenant_id and are not safe for multi-tenant access. Fail closed for tenant
 * users until the Supabase-backed, tenant-scoped store migration is completed.
 * Platform operators retain access to the legacy data for controlled migration.
 */
export async function requireInventoryUser() {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth.response;

  if (!auth.session.isPlatformUser) {
    return NextResponse.json(
      {
        error: 'Inventory and Assets are temporarily unavailable for tenant accounts while tenant-safe storage is being migrated.',
        code: 'INVENTORY_TENANT_STORAGE_MIGRATION_REQUIRED',
      },
      { status: 503 }
    );
  }

  return null;
}

export function inventoryError(error: unknown) {
  if (error instanceof InventoryError) {
    return NextResponse.json(
      { error: error.message, field: error.field ?? null },
      { status: error.status }
    );
  }
  const message = error instanceof Error ? error.message : 'Inventory request failed';
  return NextResponse.json({ error: message }, { status: 500 });
}
