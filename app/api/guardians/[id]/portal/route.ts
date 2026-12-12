import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { logAccountWork } from '@/lib/audit';
import { requestMeta } from '@/lib/system-access';
import { createGuardianWithPortal, getParentById } from '@/lib/guardian-server';
import { createInAppNotification } from '@/lib/notify';

type Params = { params: Promise<{ id: string }> };

function optionalString(value: unknown): string | null {
  const s = String(value ?? '').trim();
  return s ? s : null;
}

/** Enable portal, reset password, or list children for a guardian. */
export async function GET(_request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const parent = await getParentById(auth.session.admin, id);
    if (!parent || (auth.session.tenantId && parent.tenant_id !== auth.session.tenantId)) {
      return NextResponse.json({ error: 'Guardian not found' }, { status: 404 });
    }

    const { data: links } = await auth.session.admin
      .from('parent_students')
      .select('student_id, relationship, relationship_type, is_primary, relationship_status')
      .eq('parent_id', id);
    const studentIds = [...new Set(((links ?? []) as { student_id: string }[]).map((l) => l.student_id))];
    let students: unknown[] = [];
    if (studentIds.length) {
      const { data } = await auth.session.admin
        .from('students')
        .select('id, student_code, full_name, status, email, phone')
        .in('id', studentIds);
      students = data ?? [];
    }

    return NextResponse.json({
      guardian: { ...parent, has_portal: Boolean(parent.profile_id) },
      children: students,
      links: links ?? [],
    });
  } catch (error) {
    return dashboardError(error, 'Failed to load guardian portal info');
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    const { id } = await params;
    const body = await request.json();
    const action = String(body.action ?? 'enable').toLowerCase();

    const parent = await getParentById(session.admin, id);
    if (!parent || (session.tenantId && parent.tenant_id !== session.tenantId)) {
      return NextResponse.json({ error: 'Guardian not found' }, { status: 404 });
    }

    const meta = requestMeta(request);
    const audit = {
      admin: session.admin,
      userId: session.userId,
      tenantId: session.tenantId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    };

    if (action === 'enable' || action === 'create_portal') {
      if (parent.profile_id) {
        return NextResponse.json(
          { error: 'Guardian already has portal access', profile_id: parent.profile_id },
          { status: 409 }
        );
      }
      const email =
        optionalString(body.email)?.toLowerCase() ||
        optionalString(parent.email)?.toLowerCase();
      const password = String(body.password ?? '');
      if (!email) {
        return NextResponse.json({ error: 'Email is required to enable portal' }, { status: 400 });
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters' },
          { status: 400 }
        );
      }

      // Create auth user then attach profile_id to existing parent row
      const { data: authData, error: authError } = await session.admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: parent.full_name, role: 'guardian' },
      });
      if (authError || !authData.user) {
        return NextResponse.json(
          { error: authError?.message || 'Failed to create portal login' },
          { status: 500 }
        );
      }
      const profileId = authData.user.id;
      await session.admin.from('users').upsert({
        id: profileId,
        email,
        full_name: parent.full_name,
        phone: parent.phone,
        role: 'guardian',
        tenant_id: parent.tenant_id || session.tenantId,
        is_active: true,
      });
      const { error: updateError } = await session.admin
        .from('parents')
        .update({ profile_id: profileId, email })
        .eq('id', parent.id);
      if (updateError) {
        await session.admin.auth.admin.deleteUser(profileId).catch(() => undefined);
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }

      await createInAppNotification({
        admin: session.admin,
        userId: profileId,
        tenantId: parent.tenant_id || session.tenantId,
        title: 'Guardian portal activated',
        message: 'Your guardian portal login is ready. Sign in to view linked students.',
        type: 'system',
        actionUrl: '/guardian',
      });

      await logAccountWork(audit, {
        action: 'enable_portal',
        entityType: 'guardian',
        entityId: parent.id,
        tableName: 'parents',
        historyAction: 'update',
        details: { profile_id: profileId, email },
        newValues: { profile_id: profileId },
      });

      return NextResponse.json({ ok: true, profile_id: profileId, email });
    }

    if (action === 'reset_password') {
      if (!parent.profile_id) {
        return NextResponse.json(
          { error: 'Enable portal access before resetting the password' },
          { status: 400 }
        );
      }
      const password = String(body.password ?? '');
      if (password.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters' },
          { status: 400 }
        );
      }
      const { error } = await session.admin.auth.admin.updateUserById(parent.profile_id, {
        password,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await logAccountWork(audit, {
        action: 'reset_password',
        entityType: 'guardian',
        entityId: parent.id,
        tableName: 'parents',
        historyAction: 'update',
        details: { profile_id: parent.profile_id },
      });

      return NextResponse.json({ ok: true });
    }

    if (action === 'invite') {
      // Soft invitation: ensure portal exists (or create) and send in-app notification.
      let profileId = parent.profile_id;
      if (!profileId) {
        const email =
          optionalString(body.email)?.toLowerCase() ||
          optionalString(parent.email)?.toLowerCase();
        const password =
          String(body.password ?? '') ||
          `Tmp-${Math.random().toString(36).slice(2, 10)}!`;
        if (!email) {
          return NextResponse.json({ error: 'Email required to invite' }, { status: 400 });
        }
        const created = await createGuardianWithPortal(session.admin, {
          tenantId: parent.tenant_id || session.tenantId!,
          fullName: parent.full_name || 'Guardian',
          email,
          phone: parent.phone,
          password,
        });
        // Prefer attaching to existing parent instead of duplicate — merge profile onto current
        await session.admin
          .from('parents')
          .update({ profile_id: created.profileId, email })
          .eq('id', parent.id);
        await session.admin.from('parents').delete().eq('id', created.parent.id);
        profileId = created.profileId;
      }

      await createInAppNotification({
        admin: session.admin,
        userId: profileId!,
        tenantId: parent.tenant_id || session.tenantId,
        title: 'You are invited to the Guardian Portal',
        message: 'Sign in to DreamFlow Guardian Portal to view your linked students.',
        type: 'system',
        priority: 'high',
        actionUrl: '/guardian',
      });

      await logAccountWork(audit, {
        action: 'invite',
        entityType: 'guardian',
        entityId: parent.id,
        tableName: 'parents',
        historyAction: 'update',
        details: { profile_id: profileId },
      });

      return NextResponse.json({ ok: true, profile_id: profileId });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return dashboardError(error, 'Failed to update guardian portal');
  }
}
