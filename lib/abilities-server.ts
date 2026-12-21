import type { SupabaseClient } from '@supabase/supabase-js';
import { isPlatformRole } from '@/lib/platform-access';

/** PostgREST caps a select at 1000 rows — page so CEO / Super Admin keep every name. */
async function loadAllPermissionNames(db: SupabaseClient): Promise<string[] | null> {
  const names = new Set<string>();
  const pageSize = 1000;
  for (let from = 0; from < 20_000; from += pageSize) {
    const { data, error } = await db
      .from('permissions')
      .select('name')
      .eq('guard_name', 'web')
      .range(from, from + pageSize - 1);
    if (error) return null;
    const rows = (data ?? []) as { name: string }[];
    for (const row of rows) {
      if (row.name) names.add(row.name);
    }
    if (rows.length < pageSize) break;
  }
  return [...names];
}

async function chunkedIn<T>(
  ids: string[],
  fetchChunk: (chunk: string[]) => Promise<{ data: T[] | null; error: { message: string } | null }>
): Promise<T[]> {
  const out: T[] = [];
  const size = 80;
  for (let i = 0; i < ids.length; i += size) {
    const chunk = ids.slice(i, i + size);
    const { data, error } = await fetchChunk(chunk);
    if (error) throw new Error(error.message);
    if (data?.length) out.push(...data);
  }
  return out;
}

/**
 * Flat permission names for a user, resolved from model_has_roles → role_has_permissions.
 * Falls back to users.role (matched against roles.slug, then roles.name) when the user has no
 * explicit role links. CEO / Super Admin short-circuit to every permission name.
 *
 * Permission ID lookups are chunked — a single `.in()` with 700+ UUIDs breaks PostgREST
 * and left CEO with an empty sidebar.
 */
export async function loadUserAbilities(
  db: SupabaseClient,
  userId: string
): Promise<{ abilities: string[]; error: boolean; role?: string | null }> {
  const { data: profile } = await db
    .from('users')
    .select('role, is_active, deleted_at')
    .eq('id', userId)
    .maybeSingle();
  const profileData = profile as { role?: string | null; is_active?: boolean | null; deleted_at?: string | null } | null;
  const profileRole = profileData?.role ?? null;
  if (!profileData || profileData.is_active !== true || profileData.deleted_at) {
    return { abilities: [], error: false, role: profileRole };
  }

  if (isPlatformRole(profileRole)) {
    const names = await loadAllPermissionNames(db);
    if (!names) return { abilities: [], error: true, role: profileRole };
    return { abilities: names, error: false, role: profileRole };
  }

  const { data: roleLinks, error: roleErr } = await db
    .from('model_has_roles')
    .select('role_id')
    .eq('model_id', userId)
    .eq('model_type', 'user');

  if (roleErr) return { abilities: [], error: true, role: profileRole };

  const roleIds = ((roleLinks ?? []) as { role_id: string }[]).map((r) => r.role_id);
  if (roleIds.length === 0 && profileRole) {
    const { data: bySlug } = await db
      .from('roles')
      .select('id, slug')
      .eq('slug', profileRole)
      .eq('guard_name', 'web')
      .maybeSingle();
    if ((bySlug as { id?: string } | null)?.id) {
      roleIds.push((bySlug as { id: string }).id);
    } else {
      const { data: byName } = await db
        .from('roles')
        .select('id')
        .eq('name', profileRole)
        .eq('guard_name', 'web')
        .maybeSingle();
      if ((byName as { id?: string } | null)?.id) roleIds.push((byName as { id: string }).id);
    }
  }

  if (roleIds.length === 0) return { abilities: [], error: false, role: profileRole };

  // If any linked role is CEO / Super Admin, grant everything.
  const { data: linkedRoles } = await db
    .from('roles')
    .select('slug')
    .in('id', roleIds);
  const slugs = ((linkedRoles ?? []) as { slug: string }[]).map((r) => r.slug);
  if (slugs.some((s) => isPlatformRole(s))) {
    const names = await loadAllPermissionNames(db);
    if (!names) return { abilities: [], error: true, role: profileRole };
    return { abilities: names, error: false, role: profileRole || slugs[0] };
  }

  let pivots: { permission_id: string }[] = [];
  try {
    pivots = await chunkedIn(roleIds, async (chunk) => {
      const res = await db.from('role_has_permissions').select('permission_id').in('role_id', chunk);
      return {
        data: (res.data ?? []) as { permission_id: string }[],
        error: res.error,
      };
    });
  } catch {
    return { abilities: [], error: true, role: profileRole };
  }

  const permissionIds = [...new Set(pivots.map((p) => p.permission_id))];
  if (permissionIds.length === 0) return { abilities: [], error: false, role: profileRole };

  let permissions: { name: string }[] = [];
  try {
    permissions = await chunkedIn(permissionIds, async (chunk) => {
      const res = await db.from('permissions').select('name').in('id', chunk);
      return {
        data: (res.data ?? []) as { name: string }[],
        error: res.error,
      };
    });
  } catch {
    return { abilities: [], error: true, role: profileRole };
  }

  const names = [...new Set(permissions.map((p) => p.name).filter(Boolean))];
  return { abilities: names, error: false, role: profileRole };
}
