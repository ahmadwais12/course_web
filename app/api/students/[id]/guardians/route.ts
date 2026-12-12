import { NextResponse } from 'next/server';
import {
  requireDashboardUser,
  dashboardError,
  type DashboardSession,
} from '@/lib/dashboard-api';
import { logAccountWork } from '@/lib/audit';
import { requestMeta } from '@/lib/system-access';
import { normalizeRelationship, relationshipLabel } from '@/lib/guardian';
import {
  createGuardianRecord,
  createGuardianWithPortal,
  findDuplicateGuardians,
  getParentById,
  linkGuardianToStudent,
  listStudentGuardians,
  parsePermissionsBody,
  syncStudentDenormalizedGuardian,
  unlinkGuardianFromStudent,
} from '@/lib/guardian-server';

type Params = { params: Promise<{ id: string }> };

function optionalString(value: unknown): string | null {
  const s = String(value ?? '').trim();
  return s ? s : null;
}

async function assertStudent(
  admin: DashboardSession['admin'],
  studentId: string,
  tenantId: string | null
) {
  let query = admin
    .from('students')
    .select('id, tenant_id, full_name')
    .eq('id', studentId);
  if (tenantId) query = query.eq('tenant_id', tenantId);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  return data as { id: string; tenant_id: string | null; full_name: string | null } | null;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const student = await assertStudent(auth.session.admin, id, auth.session.tenantId);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const linked = await listStudentGuardians(auth.session.admin, id);
    return NextResponse.json(
      linked.map(({ link, parent }) => ({
        link_id: link.id,
        parent_id: link.parent_id,
        relationship: link.relationship_type || link.relationship,
        relationship_label: relationshipLabel(link.relationship_type || link.relationship),
        is_primary: Boolean(link.is_primary),
        relationship_status: link.relationship_status || 'active',
        parent,
      }))
    );
  } catch (error) {
    return dashboardError(error, 'Failed to list guardians');
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    if (!session.tenantId) {
      return NextResponse.json({ error: 'No tenant assigned' }, { status: 400 });
    }

    const { id: studentId } = await params;
    const student = await assertStudent(session.admin, studentId, session.tenantId);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const body = await request.json();
    const mode = String(body.mode ?? (body.parent_id ? 'existing' : 'new')).toLowerCase();
    const relationship = normalizeRelationship(body.relationship ?? body.relationship_type);
    const isPrimary = body.is_primary !== false;
    const permissions = parsePermissionsBody(body.permissions ?? body);
    const forceCreate = body.force_create === true;

    let parentId = optionalString(body.parent_id);
    let createdParent = null;

    if (mode === 'existing') {
      if (!parentId) {
        return NextResponse.json({ error: 'parent_id is required' }, { status: 400 });
      }
      const parent = await getParentById(session.admin, parentId);
      if (!parent || parent.tenant_id !== session.tenantId) {
        return NextResponse.json({ error: 'Guardian not found' }, { status: 404 });
      }
    } else {
      const fullName = String(body.full_name ?? body.parent_full_name ?? '').trim();
      const email = optionalString(body.email ?? body.parent_email)?.toLowerCase() ?? null;
      const phone = optionalString(body.phone ?? body.parent_phone);
      const address = optionalString(body.address ?? body.parent_address);
      const password = String(body.password ?? body.parent_password ?? '');
      const createPortal =
        body.create_portal === true ||
        body.enable_portal === true ||
        Boolean(password);

      if (!fullName) {
        return NextResponse.json({ error: 'Guardian name is required' }, { status: 400 });
      }

      const duplicates = await findDuplicateGuardians(session.admin, {
        tenantId: session.tenantId,
        email,
        phone,
        fullName,
      });
      if (duplicates.length && !forceCreate) {
        return NextResponse.json(
          {
            error: 'Possible duplicate guardian found.',
            code: 'DUPLICATE_GUARDIAN',
            matches: duplicates,
          },
          { status: 409 }
        );
      }

      if (createPortal) {
        if (!email || password.length < 6) {
          return NextResponse.json(
            { error: 'Email and password (6+) required for portal access' },
            { status: 400 }
          );
        }
        const created = await createGuardianWithPortal(session.admin, {
          tenantId: session.tenantId,
          fullName,
          email,
          phone,
          address,
          password,
        });
        createdParent = created.parent;
        parentId = created.parent.id;
      } else {
        createdParent = await createGuardianRecord(session.admin, {
          tenantId: session.tenantId,
          fullName,
          email,
          phone,
          address,
        });
        parentId = createdParent.id;
      }
    }

    if (!parentId) {
      return NextResponse.json({ error: 'Guardian id missing' }, { status: 400 });
    }

    const link = await linkGuardianToStudent(session.admin, {
      tenantId: session.tenantId,
      parentId,
      studentId,
      relationship,
      isPrimary,
      permissions,
    });

    const parent = createdParent || (await getParentById(session.admin, parentId));
    if (isPrimary && parent) {
      await syncStudentDenormalizedGuardian(session.admin, studentId, {
        name: parent.full_name,
        email: parent.email,
        phone: parent.phone,
        relationship,
      });
    }

    const meta = requestMeta(request);
    await logAccountWork(
      {
        admin: session.admin,
        userId: session.userId,
        tenantId: session.tenantId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
      {
        action: 'link',
        entityType: 'guardian_student',
        entityId: link.id,
        tableName: 'parent_students',
        historyAction: 'insert',
        details: {
          student_id: studentId,
          parent_id: parentId,
          relationship,
          mode,
        },
        newValues: { link_id: link.id, is_primary: isPrimary },
      }
    );

    return NextResponse.json({ link, parent }, { status: 201 });
  } catch (error) {
    return dashboardError(error, 'Failed to link guardian');
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    const { id: studentId } = await params;
    const student = await assertStudent(session.admin, studentId, session.tenantId);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const body = await request.json();
    const parentId = optionalString(body.parent_id);
    const linkId = optionalString(body.link_id);
    if (!parentId && !linkId) {
      return NextResponse.json({ error: 'parent_id or link_id required' }, { status: 400 });
    }

    let query = session.admin.from('parent_students').select('*').eq('student_id', studentId);
    if (linkId) query = query.eq('id', linkId);
    if (parentId) query = query.eq('parent_id', parentId);
    const { data: existing, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    if (!existing) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    if (body.relationship != null || body.relationship_type != null) {
      const relationship = normalizeRelationship(body.relationship ?? body.relationship_type);
      updates.relationship = relationship;
      updates.relationship_type = relationship;
    }
    if (body.relationship_status != null) {
      updates.relationship_status = String(body.relationship_status);
    }
    if (body.is_primary === true) {
      await session.admin
        .from('parent_students')
        .update({ is_primary: false })
        .eq('student_id', studentId)
        .eq('is_primary', true);
      updates.is_primary = true;
    } else if (body.is_primary === false) {
      updates.is_primary = false;
    }

    if (body.permissions || body.receives_notifications != null) {
      const permissions = parsePermissionsBody(body.permissions ?? body);
      Object.assign(updates, {
        receives_notifications: permissions.receivesNotifications,
        can_view_academic_records: permissions.canViewAcademicRecords,
        can_view_financial_records: permissions.canViewFinancialRecords,
        can_pay_fees: permissions.canPayFees,
        can_contact_institute: permissions.canContactInstitute,
        emergency_contact: permissions.emergencyContact,
      });
    }

    const { data: updated, error: updateError } = await session.admin
      .from('parent_students')
      .update(updates)
      .eq('id', existing.id)
      .select('*')
      .single();
    if (updateError) throw new Error(updateError.message);

    if (updates.is_primary === true) {
      const parent = await getParentById(session.admin, existing.parent_id);
      if (parent) {
        await syncStudentDenormalizedGuardian(session.admin, studentId, {
          name: parent.full_name,
          email: parent.email,
          phone: parent.phone,
          relationship:
            (updates.relationship as string) ||
            existing.relationship_type ||
            existing.relationship,
        });
      }
    }

    const meta = requestMeta(request);
    await logAccountWork(
      {
        admin: session.admin,
        userId: session.userId,
        tenantId: session.tenantId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
      {
        action: 'update',
        entityType: 'guardian_student',
        entityId: existing.id,
        tableName: 'parent_students',
        historyAction: 'update',
        details: { student_id: studentId, parent_id: existing.parent_id },
        oldValues: existing,
        newValues: updated,
      }
    );

    return NextResponse.json({ link: updated });
  } catch (error) {
    return dashboardError(error, 'Failed to update guardian link');
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    const { id: studentId } = await params;
    const student = await assertStudent(session.admin, studentId, session.tenantId);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const body = await request.json().catch(() => ({}));
    const parentId =
      optionalString(body.parent_id) || optionalString(searchParams.get('parent_id'));
    if (!parentId) {
      return NextResponse.json({ error: 'parent_id required' }, { status: 400 });
    }

    const { data: existing } = await session.admin
      .from('parent_students')
      .select('*')
      .eq('student_id', studentId)
      .eq('parent_id', parentId)
      .maybeSingle();

    await unlinkGuardianFromStudent(session.admin, { parentId, studentId });

    if (existing?.is_primary) {
      const remaining = await listStudentGuardians(session.admin, studentId);
      const nextPrimary = remaining[0];
      if (nextPrimary?.parent) {
        await session.admin
          .from('parent_students')
          .update({ is_primary: true })
          .eq('id', nextPrimary.link.id);
        await syncStudentDenormalizedGuardian(session.admin, studentId, {
          name: nextPrimary.parent.full_name,
          email: nextPrimary.parent.email,
          phone: nextPrimary.parent.phone,
          relationship:
            nextPrimary.link.relationship_type || nextPrimary.link.relationship,
        });
      } else {
        await syncStudentDenormalizedGuardian(session.admin, studentId, null);
      }
    }

    const meta = requestMeta(request);
    await logAccountWork(
      {
        admin: session.admin,
        userId: session.userId,
        tenantId: session.tenantId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
      {
        action: 'unlink',
        entityType: 'guardian_student',
        entityId: existing?.id ?? parentId,
        tableName: 'parent_students',
        historyAction: 'delete',
        details: { student_id: studentId, parent_id: parentId },
        oldValues: existing ?? { parent_id: parentId, student_id: studentId },
      }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return dashboardError(error, 'Failed to unlink guardian');
  }
}
