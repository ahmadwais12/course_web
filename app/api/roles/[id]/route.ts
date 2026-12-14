import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { GUARD_NAME } from '@/lib/rbac';
import { toRoleSlug } from '@/lib/roles';
import { softDeleteEntity } from '@/lib/soft-delete';
import { requestMeta } from '@/lib/system-access';
import { requireDashboardUser } from '@/lib/dashboard-api';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const access = await requireDashboardUser();
    if (!access.ok) return access.response;
    if (!access.session.isPlatformUser && access.session.role !== 'admin') {
      return NextResponse.json({ error: 'Organization administrator access required' }, { status: 403 });
    }
    const { id } = await params;
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    const slug = toRoleSlug(String(body.slug ?? name));
    const hasDescription = Object.prototype.hasOwnProperty.call(body, 'description');
    const description = hasDescription
      ? body.description == null
        ? null
        : String(body.description).trim() || null
      : undefined;
    const permissionIds: string[] = Array.isArray(body.permissions) ? body.permissions : [];
    if (!name) return NextResponse.json({ error: 'Role name is required' }, { status: 400 });
    if (!slug) return NextResponse.json({ error: 'Role slug is required' }, { status: 400 });

    const supabase = await createClient();
    const { data: targetRole, error: targetError } = await supabase
      .from('roles').select('id, tenant_id, is_system').eq('id', id).maybeSingle();
    if (targetError) return NextResponse.json({ error: 'Unable to verify role scope' }, { status: 503 });
    if (!targetRole) return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    if (!access.session.isPlatformUser && (targetRole.tenant_id !== access.session.tenantId || targetRole.is_system)) {
      return NextResponse.json({ error: 'You can only modify custom roles in your organization' }, { status: 403 });
    }
    const patch: Record<string, unknown> = {
      name,
      slug,
      guard_name: GUARD_NAME,
      ...(hasDescription ? { description: description ?? null } : {}),
      updated_at: new Date().toISOString(),
    };
    type RoleRecord = {
      id: string;
      name: string;
      slug: string;
      guard_name: string;
      description?: string | null;
    };
    let role: RoleRecord | null = null;
    let error: { message?: string } | null = null;

    let updateQuery = supabase
      .from('roles')
      .update(patch)
      .eq('id', id);
    if (!access.session.isPlatformUser) updateQuery = updateQuery.eq('tenant_id', access.session.tenantId);
    const first = await updateQuery
      .select('*')
      .single();
    role = (first.data as RoleRecord | null) ?? null;
    error = first.error;

    if (error && /description/i.test(error.message ?? '')) {
      delete patch.description;
      let retryQuery = supabase
        .from('roles')
        .update(patch)
        .eq('id', id);
      if (!access.session.isPlatformUser) retryQuery = retryQuery.eq('tenant_id', access.session.tenantId);
      const retry = await retryQuery
        .select('*')
        .single();
      role = (retry.data as RoleRecord | null) ?? null;
      error = retry.error;
    }

    if (error || !role) {
      return NextResponse.json(
        { error: error?.message || 'Failed to update role' },
        { status: 500 }
      );
    }

    await supabase.from('role_has_permissions').delete().eq('role_id', id);
    if (permissionIds.length > 0) {
      const rows = permissionIds.map((permission_id) => ({
        role_id: id,
        permission_id,
      }));
      const { error: syncError } = await supabase.from('role_has_permissions').insert(rows);
      if (syncError) return NextResponse.json({ error: syncError.message }, { status: 500 });
    }

    return NextResponse.json({ ...role, slug: role.slug || slug });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update role';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const access = await requireDashboardUser();
    if (!access.ok) return access.response;
    if (!access.session.isPlatformUser && access.session.role !== 'admin') {
      return NextResponse.json({ error: 'Organization administrator access required' }, { status: 403 });
    }
    const { id } = await params;
    const supabase = await createClient();
    const { data: targetRole, error: targetError } = await supabase
      .from('roles').select('id, tenant_id, is_system').eq('id', id).maybeSingle();
    if (targetError) return NextResponse.json({ error: 'Unable to verify role scope' }, { status: 503 });
    if (!targetRole) return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    if (!access.session.isPlatformUser && (targetRole.tenant_id !== access.session.tenantId || targetRole.is_system)) {
      return NextResponse.json({ error: 'You can only delete custom roles in your organization' }, { status: 403 });
    }
    const user = { id: access.session.userId };
    const admin = createSupabaseAdminClient();
    const meta = requestMeta(request);
    const { data: actorProfile } = await admin
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .maybeSingle();

    const result = await softDeleteEntity({
      admin,
      entityType: 'role',
      entityId: id,
      deletedBy: user.id,
      tenantId: targetRole.tenant_id ?? null,
      audit: {
        userId: user.id,
        tenantId: targetRole.tenant_id ?? null,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, soft_deleted: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete role';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
