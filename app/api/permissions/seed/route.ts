import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/system-access';
import { seedDefaultPermissionsAndGrantFullAccess } from '@/lib/permission-seed';

/**
 * POST — seed create/edit/delete/view for every page module, then grant
 * ALL permissions to CEO + Super Admin (Karwann PermissionSeeder pattern).
 */
export async function POST() {
  try {
    const access = await requireStaff({ manage: true });
    if ('error' in access) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const result = await seedDefaultPermissionsAndGrantFullAccess(access.admin);
    return NextResponse.json({
      message: `Seeded ${result.createdCount} permissions; CEO/Super Admin now have all ${result.permissionsGranted} permissions.`,
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to seed permissions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
