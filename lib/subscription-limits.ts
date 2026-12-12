import type { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { DEFAULT_BUSINESS_PLANS } from '@/lib/business-plans';

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

export type PlanResource =
  | 'branches'
  | 'students'
  | 'guardians'
  | 'staff'
  | 'users';

export type ResolvedPlanLimits = {
  planSlug: string;
  maxUsers: number | null;
  maxBranches: number | null;
  maxStudents: number | null;
  maxGuardians: number | null;
  maxStaff: number | null;
  features: string[];
};

export type LimitCheckResult =
  | { ok: true; limits: ResolvedPlanLimits; usage: number; limit: number | null }
  | {
      ok: false;
      code: 'PLAN_LIMIT_REACHED';
      resource: PlanResource;
      limits: ResolvedPlanLimits;
      usage: number;
      limit: number;
      message: string;
    };

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Resolve central org tenant for a branch or central tenant id. */
export async function resolveCentralTenantId(
  admin: AdminClient,
  tenantId: string
): Promise<{ centralId: string; planSlug: string; maxUsersOverride: number | null }> {
  const { data: tenant, error } = await admin
    .from('tenants')
    .select('id, organization_type, parent_tenant_id, plan, max_users')
    .eq('id', tenantId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!tenant) throw new Error('Tenant not found');

  const orgType = String((tenant as { organization_type?: string }).organization_type || '');
  const parentId = (tenant as { parent_tenant_id?: string | null }).parent_tenant_id ?? null;

  if (orgType === 'branch' && parentId) {
    const { data: parent } = await admin
      .from('tenants')
      .select('id, plan, max_users')
      .eq('id', parentId)
      .maybeSingle();
    return {
      centralId: parentId,
      planSlug: String((parent as { plan?: string } | null)?.plan || 'standard'),
      maxUsersOverride: numberOrNull((parent as { max_users?: number | null } | null)?.max_users),
    };
  }

  return {
    centralId: tenantId,
    planSlug: String((tenant as { plan?: string }).plan || 'standard'),
    maxUsersOverride: numberOrNull((tenant as { max_users?: number | null }).max_users),
  };
}

export async function resolvePlanLimits(
  admin: AdminClient,
  tenantId: string
): Promise<ResolvedPlanLimits> {
  const { centralId, planSlug, maxUsersOverride } = await resolveCentralTenantId(admin, tenantId);
  const slug = planSlug.trim().toLowerCase() || 'standard';

  let planRow: Record<string, unknown> | null = null;
  const { data, error } = await admin
    .from('business_plans')
    .select(
      'slug, max_users, max_branches, max_students, max_guardians, max_staff, features, is_active, status'
    )
    .eq('slug', slug)
    .maybeSingle();

  if (!error && data) {
    planRow = data as Record<string, unknown>;
  } else if (error && /max_students|max_guardians|max_staff/i.test(error.message)) {
    const retry = await admin
      .from('business_plans')
      .select('slug, max_users, max_branches, features, is_active, status')
      .eq('slug', slug)
      .maybeSingle();
    planRow = (retry.data as Record<string, unknown> | null) ?? null;
  }

  const fallback = DEFAULT_BUSINESS_PLANS.find((p) => p.slug === slug) ?? DEFAULT_BUSINESS_PLANS[0];
  const maxUsers =
    maxUsersOverride ??
    numberOrNull(planRow?.max_users) ??
    fallback.max_users;

  void centralId;
  return {
    planSlug: slug,
    maxUsers,
    maxBranches: numberOrNull(planRow?.max_branches) ?? fallback.max_branches,
    maxStudents:
      numberOrNull(planRow?.max_students) ??
      (maxUsers == null ? null : maxUsers * 20),
    maxGuardians:
      numberOrNull(planRow?.max_guardians) ??
      (maxUsers == null ? null : maxUsers * 15),
    maxStaff: numberOrNull(planRow?.max_staff) ?? maxUsers,
    features: Array.isArray(planRow?.features)
      ? (planRow!.features as string[])
      : fallback.features,
  };
}

async function countForCentral(
  admin: AdminClient,
  centralId: string,
  resource: PlanResource
): Promise<number> {
  const { data: branches } = await admin
    .from('tenants')
    .select('id')
    .eq('parent_tenant_id', centralId)
    .eq('organization_type', 'branch');
  const branchIds = ((branches ?? []) as { id: string }[]).map((b) => b.id);
  const scopeIds = [centralId, ...branchIds];

  if (resource === 'branches') {
    return branchIds.length;
  }

  if (resource === 'students') {
    const { count, error } = await admin
      .from('students')
      .select('id', { count: 'exact', head: true })
      .in('tenant_id', scopeIds);
    if (error && /deleted_at/i.test(error.message)) {
      // ignore
    }
    if (error && !/deleted_at/i.test(error.message)) {
      // retry without soft-delete filter already not applied
      const retry = await admin
        .from('students')
        .select('id', { count: 'exact', head: true })
        .in('tenant_id', scopeIds);
      return retry.count ?? 0;
    }
    return count ?? 0;
  }

  if (resource === 'guardians') {
    const { count } = await admin
      .from('parents')
      .select('id', { count: 'exact', head: true })
      .in('tenant_id', scopeIds);
    return count ?? 0;
  }

  // staff / users: non-student, non-guardian roles
  const { data: users } = await admin
    .from('users')
    .select('id, role')
    .in('tenant_id', scopeIds)
    .eq('is_active', true);
  const rows = (users ?? []) as { id: string; role: string | null }[];
  const staffish = rows.filter((u) => {
    const role = String(u.role || '').toLowerCase();
    return role && !['student', 'guardian', 'parent'].includes(role);
  });
  return staffish.length;
}

function limitForResource(limits: ResolvedPlanLimits, resource: PlanResource): number | null {
  switch (resource) {
    case 'branches':
      return limits.maxBranches;
    case 'students':
      return limits.maxStudents;
    case 'guardians':
      return limits.maxGuardians;
    case 'staff':
      return limits.maxStaff;
    case 'users':
      return limits.maxUsers;
    default:
      return null;
  }
}

/**
 * Assert the business plan allows creating one more of `resource`.
 * null limit = unlimited. Counts across central + all branch tenants.
 */
export async function assertPlanAllows(
  admin: AdminClient,
  tenantId: string,
  resource: PlanResource,
  adding = 1
): Promise<LimitCheckResult> {
  const { centralId } = await resolveCentralTenantId(admin, tenantId);
  const limits = await resolvePlanLimits(admin, centralId);
  const limit = limitForResource(limits, resource);
  const usage = await countForCentral(admin, centralId, resource);

  if (limit == null) {
    return { ok: true, limits, usage, limit: null };
  }

  if (usage + adding > limit) {
    const label =
      resource === 'branches'
        ? 'branches'
        : resource === 'students'
          ? 'students'
          : resource === 'guardians'
            ? 'guardian accounts'
            : resource === 'staff'
              ? 'staff accounts'
              : 'users';
    return {
      ok: false,
      code: 'PLAN_LIMIT_REACHED',
      resource,
      limits,
      usage,
      limit,
      message: `Your ${limits.planSlug} plan allows ${limit} ${label}. You currently have ${usage}. Upgrade the plan or remove unused records.`,
    };
  }

  return { ok: true, limits, usage, limit };
}

/** Pure helper for unit tests — compare usage against a numeric cap. */
export function wouldExceedLimit(usage: number, limit: number | null, adding = 1): boolean {
  if (limit == null) return false;
  return usage + adding > limit;
}
