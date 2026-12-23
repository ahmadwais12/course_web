/**
 * Sync central/branch orgs into public.businesses with Business Admin / Branch Admin roles.
 * Tenants remain the scoping key; businesses is the dedicated registry.
 */

import type { OrganizationType } from '@/lib/business';
import { businessStatusFromRow, profileFieldFromRow, servicesFromRow } from '@/lib/business';

type SupabaseLike = {
  from: (table: string) => any;
};

export const BUSINESS_ROLE_SLUGS = {
  central: 'business_admin',
  branch: 'branch_admin',
} as const;

async function roleIdBySlug(
  supabase: SupabaseLike,
  slug: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from('roles')
    .select('id')
    .eq('slug', slug)
    .eq('guard_name', 'web')
    .is('deleted_at', null)
    .maybeSingle();

  if (error && /deleted_at/i.test(error.message)) {
    const retry = await supabase
      .from('roles')
      .select('id')
      .eq('slug', slug)
      .eq('guard_name', 'web')
      .maybeSingle();
    return (retry.data?.id as string | undefined) ?? null;
  }

  return (data?.id as string | undefined) ?? null;
}

/** Resolve Business Admin or Branch Admin role id from public.roles. */
export async function resolveOrgRoleId(
  supabase: SupabaseLike,
  organizationType: OrganizationType
): Promise<string | null> {
  const slug = BUSINESS_ROLE_SLUGS[organizationType];
  const roleId = await roleIdBySlug(supabase, slug);
  if (roleId) return roleId;
  if (organizationType === 'central') return roleIdBySlug(supabase, 'admin');
  return null;
}

type TenantLike = {
  id: string;
  name: string;
  slug: string;
  tenant_code?: string | null;
  organization_type: OrganizationType | string;
  parent_tenant_id?: string | null;
  description?: string | null;
  website?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  plan?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  is_active?: boolean | null;
  settings?: Record<string, unknown> | null;
  bio?: string | null;
  tagline?: string | null;
  city?: string | null;
  country?: string | null;
  services?: unknown;
  working_hours?: Record<string, unknown> | string | null;
  business_type_id?: string | null;
  business_type_name?: string | null;
  business_type_slug?: string | null;
};

function registryPayloadFromTenant(
  tenant: TenantLike,
  extras: {
    roleId: string | null;
    parentBusinessId: string | null;
    createdBy?: string | null;
  }
) {
  const status = businessStatusFromRow(tenant);
  const record = tenant as TenantLike & Record<string, unknown>;
  const settings = (tenant.settings ?? {}) as Record<string, unknown>;

  return {
    tenant_id: tenant.id,
    parent_business_id: extras.parentBusinessId,
    parent_tenant_id: tenant.organization_type === 'branch' ? tenant.parent_tenant_id ?? null : null,
    organization_type: tenant.organization_type === 'branch' ? 'branch' : 'central',
    name: tenant.name,
    slug: tenant.slug,
    tenant_code: tenant.tenant_code ?? null,
    description: tenant.description ?? null,
    bio: profileFieldFromRow(record, 'bio'),
    tagline: profileFieldFromRow(record, 'tagline'),
    website: tenant.website ?? null,
    address: tenant.address ?? null,
    city: profileFieldFromRow(record, 'city'),
    country: profileFieldFromRow(record, 'country'),
    phone: tenant.phone ?? null,
    email: tenant.email ?? null,
    plan: tenant.plan ?? null,
    logo_url: tenant.logo_url ?? null,
    cover_url:
      tenant.cover_url ??
      (typeof settings.cover_url === 'string' ? settings.cover_url : null),
    business_type_id:
      tenant.business_type_id ??
      (typeof settings.business_type_id === 'string' ? settings.business_type_id : null),
    business_type_name:
      tenant.business_type_name ??
      (typeof settings.business_type_name === 'string' ? settings.business_type_name : null),
    business_type_slug:
      tenant.business_type_slug ??
      (typeof settings.business_type_slug === 'string' ? settings.business_type_slug : null),
    services: servicesFromRow(record),
    working_hours:
      tenant.working_hours && typeof tenant.working_hours === 'object'
        ? tenant.working_hours
        : settings.working_hours && typeof settings.working_hours === 'object'
          ? settings.working_hours
          : {},
    settings,
    status,
    is_active: status === 'active',
    role_id: extras.roleId,
    ...(extras.createdBy ? { created_by: extras.createdBy } : {}),
    updated_at: new Date().toISOString(),
  };
}

/** Insert or update the businesses row for a tenant (Business Admin / Branch Admin linked). */
export async function syncBusinessRegistry(
  supabase: SupabaseLike,
  tenant: TenantLike,
  opts?: { createdBy?: string | null }
): Promise<{ id: string | null; role_id: string | null; error?: string }> {
  const orgType: OrganizationType =
    tenant.organization_type === 'branch' ? 'branch' : 'central';

  const roleId = await resolveOrgRoleId(supabase, orgType);

  let parentBusinessId: string | null = null;
  if (orgType === 'branch' && tenant.parent_tenant_id) {
    const { data: parentBiz } = await supabase
      .from('businesses')
      .select('id')
      .eq('tenant_id', tenant.parent_tenant_id)
      .eq('organization_type', 'central')
      .maybeSingle();
    parentBusinessId = (parentBiz?.id as string | undefined) ?? null;
  }

  const payload = registryPayloadFromTenant(tenant, {
    roleId,
    parentBusinessId,
    createdBy: opts?.createdBy ?? null,
  });

  const { data: existing } = await supabase
    .from('businesses')
    .select('id')
    .eq('tenant_id', tenant.id)
    .maybeSingle();

  if (existing?.id) {
    const { data, error } = await supabase
      .from('businesses')
      .update(payload)
      .eq('id', existing.id)
      .select('id, role_id')
      .single();
    if (error) {
      if (/schema cache|does not exist|Could not find the table/i.test(error.message)) {
        return { id: null, role_id: roleId, error: error.message };
      }
      return { id: existing.id as string, role_id: roleId, error: error.message };
    }
    return {
      id: (data?.id as string) ?? (existing.id as string),
      role_id: (data?.role_id as string | null) ?? roleId,
    };
  }

  const { data, error } = await supabase
    .from('businesses')
    .insert({ ...payload, created_at: new Date().toISOString() })
    .select('id, role_id')
    .single();

  if (error) {
    return { id: null, role_id: roleId, error: error.message };
  }

  return {
    id: (data?.id as string) ?? null,
    role_id: (data?.role_id as string | null) ?? roleId,
  };
}

/** Soft-delete businesses row when tenant is soft-deleted. */
export async function softDeleteBusinessRegistry(
  supabase: SupabaseLike,
  tenantId: string,
  deletedBy?: string | null
): Promise<void> {
  await supabase
    .from('businesses')
    .update({
      deleted_at: new Date().toISOString(),
      deleted_by: deletedBy ?? null,
      is_active: false,
      status: 'inactive',
      updated_at: new Date().toISOString(),
    })
    .eq('tenant_id', tenantId)
    .is('deleted_at', null);
}
