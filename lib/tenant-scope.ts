import type { SupabaseClient } from '@supabase/supabase-js';

type TenantScopeSession = {
  isPlatformUser: boolean;
  tenantId: string | null;
};

/**
 * Tenant IDs a signed-in org user may read.
 * Platform users: `null` (no tenant filter).
 * Branch users: only their branch.
 * Central business users: their organization plus every child branch.
 */
export async function visibleTenantIds(
  admin: SupabaseClient,
  session: TenantScopeSession
): Promise<string[] | null> {
  if (session.isPlatformUser) return null;
  if (!session.tenantId) return [];

  const { data: tenant } = await admin
    .from('tenants')
    .select('id, organization_type, parent_tenant_id')
    .eq('id', session.tenantId)
    .maybeSingle();

  if (!tenant) return [session.tenantId];

  const isBranch =
    tenant.organization_type === 'branch' || Boolean(tenant.parent_tenant_id);
  if (isBranch) return [tenant.id];

  let query = admin
    .from('tenants')
    .select('id')
    .eq('parent_tenant_id', tenant.id)
    .eq('organization_type', 'branch');
  let { data: children, error } = await query.is('deleted_at', null);
  if (error && /deleted_at/i.test(error.message)) {
    const retry = await admin
      .from('tenants')
      .select('id')
      .eq('parent_tenant_id', tenant.id)
      .eq('organization_type', 'branch');
    children = retry.data;
  }

  return [tenant.id, ...((children ?? []) as { id: string }[]).map((row) => row.id)];
}

export function applyTenantScope<T>(query: T, tenantIds: string[] | null): T {
  const scoped = query as T & {
    eq: (column: string, value: string) => T;
    in: (column: string, values: string[]) => T;
  };
  if (tenantIds == null) return query;
  if (tenantIds.length === 0) {
    return scoped.eq('tenant_id', '00000000-0000-0000-0000-000000000000');
  }
  if (tenantIds.length === 1) return scoped.eq('tenant_id', tenantIds[0]);
  return scoped.in('tenant_id', tenantIds);
}
