import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { GUARD_NAME } from '@/lib/rbac';
import { toRoleSlug } from '@/lib/roles';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';

async function loadAllRolePermissionLinks(
  admin: { from: (table: string) => any },
  roleIds: string[]
) {
  const rows: { role_id: string; permission_id: string }[] = [];
  const pageSize = 1000;
  for (let from = 0; from < 50_000; from += pageSize) {
    const { data, error } = await admin
      .from('role_has_permissions')
      .select('role_id, permission_id')
      .in('role_id', roleIds)
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as { role_id: string; permission_id: string }[];
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

async function loadPermissionsById(
  admin: { from: (table: string) => any },
  permissionIds: string[]
) {
  const permById = new Map<string, { id: string; name: string; guard_name: string }>();
  const size = 80;
  for (let i = 0; i < permissionIds.length; i += size) {
    const chunk = permissionIds.slice(i, i + size);
    const { data, error } = await admin.from('permissions').select('*').in('id', chunk);
    if (error) throw new Error(error.message);
    for (const row of data ?? []) {
      permById.set(String(row.id), row);
    }
  }
  return permById;
}

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const admin = auth.session.admin;
    let { data: roles, error } = await admin
      .from('roles')
      .select('*')
      .eq('guard_name', GUARD_NAME)
      .is('deleted_at', null)
      .order('name');

    if (error && /deleted_at/i.test(error.message)) {
      const retry = await admin
        .from('roles')
        .select('*')
        .eq('guard_name', GUARD_NAME)
        .order('name');
      roles = retry.data;
      error = retry.error;
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const roleIds = (roles ?? []).map((r) => r.id);
    if (roleIds.length === 0) return NextResponse.json([]);

    const pivots = await loadAllRolePermissionLinks(admin, roleIds);
    const permissionIds = [...new Set(pivots.map((p) => p.permission_id))];
    const permById = permissionIds.length
      ? await loadPermissionsById(admin, permissionIds)
      : new Map<string, { id: string; name: string; guard_name: string }>();

    const result = (roles ?? []).map((role) => ({
      ...role,
      slug: role.slug || toRoleSlug(role.name),
      permissions: pivots
        .filter((p) => p.role_id === role.id)
        .map((p) => permById.get(p.permission_id))
        .filter(Boolean),
    }));

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch roles';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Create role + syncPermissions(permissionIds) — uses roles.slug for users.role */
type RoleRecord = {
  id: string;
  name: string;
  slug: string;
  guard_name: string;
  description?: string | null;
};

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const permission = await loadUserAbilities(auth.session.admin, auth.session.userId);
    if (permission.error) {
      return NextResponse.json({ error: 'Unable to verify role permissions' }, { status: 503 });
    }
    if (!permission.abilities.includes('roles.create')) {
      return NextResponse.json({ error: 'roles.create permission required' }, { status: 403 });
    }
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    const slug = toRoleSlug(String(body.slug ?? name));
    const description = body.description == null ? null : String(body.description).trim() || null;
    const permissionIds: string[] = Array.isArray(body.permissions) ? body.permissions : [];
    if (!name) return NextResponse.json({ error: 'Role name is required' }, { status: 400 });
    if (!slug) return NextResponse.json({ error: 'Role slug is required' }, { status: 400 });

    const supabase = await createClient();
    let role: RoleRecord | null = null;
    let error: { message?: string } | null = null;

    const first = await supabase
      .from('roles')
      .insert({ name, slug, guard_name: GUARD_NAME, description, tenant_id: auth.session.isPlatformUser ? null : auth.session.tenantId, is_system: false, is_active: true })
      .select('*')
      .single();
    role = (first.data as RoleRecord | null) ?? null;
    error = first.error;

    if (error && /description/i.test(error.message ?? '')) {
      const retry = await supabase
        .from('roles')
        .insert({ name, slug, guard_name: GUARD_NAME, tenant_id: auth.session.isPlatformUser ? null : auth.session.tenantId, is_system: false, is_active: true })
        .select('*')
        .single();
      role = (retry.data as RoleRecord | null) ?? null;
      error = retry.error;
    }

    if (error || !role) {
      return NextResponse.json(
        { error: error?.message || 'Failed to create role' },
        { status: 500 }
      );
    }

    if (permissionIds.length > 0) {
      const rows = permissionIds.map((permission_id) => ({
        role_id: role!.id,
        permission_id,
      }));
      const { error: syncError } = await supabase.from('role_has_permissions').insert(rows);
      if (syncError) return NextResponse.json({ error: syncError.message }, { status: 500 });
    }

    return NextResponse.json({ ...role, slug: role.slug || slug }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create role';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
