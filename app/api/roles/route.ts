import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { GUARD_NAME } from '@/lib/rbac';
import { toRoleSlug } from '@/lib/roles';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const supabase = await createClient();
    let { data: roles, error } = await supabase
      .from('roles')
      .select('*')
      .eq('guard_name', GUARD_NAME)
      .is('deleted_at', null)
      .order('name');

    if (error && /deleted_at/i.test(error.message)) {
      const retry = await supabase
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

    const { data: pivots } = await supabase
      .from('role_has_permissions')
      .select('role_id, permission_id')
      .in('role_id', roleIds);

    const permissionIds = [...new Set((pivots ?? []).map((p) => p.permission_id))];
    const { data: permissions } = permissionIds.length
      ? await supabase.from('permissions').select('*').in('id', permissionIds)
      : { data: [] as { id: string; name: string; guard_name: string }[] };

    const permById = new Map((permissions ?? []).map((p) => [p.id, p]));

    const result = (roles ?? []).map((role) => ({
      ...role,
      slug: role.slug || toRoleSlug(role.name),
      permissions: (pivots ?? [])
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
