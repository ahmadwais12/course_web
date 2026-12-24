import type { SupabaseClient } from '@supabase/supabase-js';
import { loadUserAbilities } from '@/lib/abilities-server';
import { BRANCH_ASSIGN_PERMISSION } from '@/lib/branch-assign';

type TenantScopeSession = {
  isPlatformUser: boolean;
  tenantId: string | null;
  userId?: string;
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

export function tenantIsVisible(
  tenantIds: string[] | null,
  tenantId: string | null | undefined
): boolean {
  if (tenantIds == null) return true;
  if (!tenantId) return false;
  return tenantIds.includes(tenantId);
}

async function sessionCanAssignBranch(
  admin: SupabaseClient,
  session: TenantScopeSession
): Promise<boolean> {
  if (session.isPlatformUser) return true;
  if (!session.userId) return false;
  const loaded = await loadUserAbilities(admin, session.userId);
  if (loaded.error) return false;
  return loaded.abilities.includes(BRANCH_ASSIGN_PERMISSION);
}

/**
 * Resolve the tenant a signed-in user may write into.
 * Platform users must send an explicit tenant. Org users write to their own
 * tenant unless they have Assign Branch permission and pick a visible branch.
 */
export async function resolveWritableTenantId(
  admin: SupabaseClient,
  session: TenantScopeSession,
  requested: string | null | undefined
): Promise<{ tenantId: string } | { error: string; status: number }> {
  const requestedId = String(requested ?? '').trim();
  if (session.isPlatformUser) {
    if (!requestedId) {
      return { error: 'Select a business or branch', status: 400 };
    }
    return { tenantId: requestedId };
  }

  const visible = await visibleTenantIds(admin, session);
  if (!visible?.length) {
    return {
      error: 'Your account has no tenant assigned. Contact an administrator.',
      status: 400,
    };
  }

  const tenantId = requestedId || session.tenantId || '';
  if (!tenantId) {
    return {
      error: 'Your account has no tenant assigned. Contact an administrator.',
      status: 400,
    };
  }
  if (!visible.includes(tenantId)) {
    return { error: 'You cannot create records in another organization', status: 403 };
  }
  if (session.tenantId && tenantId !== session.tenantId) {
    const allowed = await sessionCanAssignBranch(admin, session);
    if (!allowed) {
      return { error: 'You do not have permission to assign a branch', status: 403 };
    }
  }
  return { tenantId };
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
