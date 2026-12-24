import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { visibleTenantIds } from '@/lib/tenant-scope';

type TenantRow = {
  id: string;
  name: string | null;
  organization_type: string | null;
  parent_tenant_id: string | null;
  is_active: boolean | null;
};

/** Business / branch options the signed-in user may assign records to. */
export async function GET() {
  try {
    const access = await requireDashboardUser();
    if (!access.ok) return access.response;

    const tenantIds = await visibleTenantIds(access.session.admin, access.session);
    let query = access.session.admin
      .from('tenants')
      .select('id, name, organization_type, parent_tenant_id, is_active')
      .order('name');
    if (tenantIds) {
      if (!tenantIds.length) return NextResponse.json([]);
      query = query.in('id', tenantIds);
    }

    let { data, error } = await query.is('deleted_at', null);
    if (error && /deleted_at/i.test(error.message)) {
      const retry = tenantIds
        ? await access.session.admin
            .from('tenants')
            .select('id, name, organization_type, parent_tenant_id, is_active')
            .in('id', tenantIds)
            .order('name')
        : await access.session.admin
            .from('tenants')
            .select('id, name, organization_type, parent_tenant_id, is_active')
            .order('name');
      data = retry.data;
      error = retry.error;
    }
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const rows = (data ?? []) as TenantRow[];
    const parentIds = [
      ...new Set(rows.map((row) => row.parent_tenant_id).filter(Boolean) as string[]),
    ];
    const parentNames = new Map<string, string>();
    if (parentIds.length) {
      const { data: parents } = await access.session.admin
        .from('tenants')
        .select('id, name')
        .in('id', parentIds);
      for (const parent of parents ?? []) {
        parentNames.set(parent.id, parent.name);
      }
    }

    return NextResponse.json(
      rows
        .filter((row) => row.is_active !== false)
        .map((row) => ({
          id: row.id,
          name: row.name,
          organization_type: row.organization_type,
          parent_tenant_id: row.parent_tenant_id,
          parent_name: row.parent_tenant_id
            ? parentNames.get(row.parent_tenant_id) ?? null
            : null,
          is_active: row.is_active,
        }))
    );
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load organization units');
  }
}
