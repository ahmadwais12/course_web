import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { logAccountWork } from '@/lib/audit';
import { requestMeta } from '@/lib/system-access';
import { normalizeRelationship } from '@/lib/guardian';
import {
  createGuardianRecord,
  createGuardianWithPortal,
  findDuplicateGuardians,
  parsePermissionsBody,
  searchGuardians,
} from '@/lib/guardian-server';
import { resolveWritableTenantId } from '@/lib/tenant-scope';

function optionalString(value: unknown): string | null {
  const s = String(value ?? '').trim();
  return s ? s : null;
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    const { searchParams } = new URL(request.url);
    const writable = await resolveWritableTenantId(
      session.admin,
      session,
      searchParams.get('tenant_id')
    );
    if ('error' in writable) {
      return NextResponse.json({ error: writable.error }, { status: writable.status });
    }
    const tenantId = writable.tenantId;

    const q = searchParams.get('q') || searchParams.get('search') || '';
    const checkDuplicates = searchParams.get('duplicates') === '1';
    const email = searchParams.get('email');
    const phone = searchParams.get('phone');
    const fullName = searchParams.get('full_name') || searchParams.get('name');

    if (checkDuplicates) {
      const matches = await findDuplicateGuardians(session.admin, {
        tenantId,
        email,
        phone,
        fullName,
      });
      return NextResponse.json({ matches });
    }

    const guardians = await searchGuardians(session.admin, {
      tenantId,
      q,
      limit: Number(searchParams.get('limit') || 20) || 20,
    });

    const parentIds = guardians.map((g) => g.id);
    let childCounts = new Map<string, number>();
    if (parentIds.length) {
      const { data: links } = await session.admin
        .from('parent_students')
        .select('parent_id')
        .in('parent_id', parentIds);
      childCounts = (links ?? []).reduce((map, row) => {
        const id = String((row as { parent_id: string }).parent_id);
        map.set(id, (map.get(id) || 0) + 1);
        return map;
      }, new Map<string, number>());
    }

    return NextResponse.json(
      guardians.map((g) => ({
        ...g,
        has_portal: Boolean(g.profile_id),
        linked_students: childCounts.get(g.id) || 0,
      }))
    );
  } catch (error) {
    return dashboardError(error, 'Failed to search guardians');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { session } = auth;
    if (!session.tenantId) {
      return NextResponse.json({ error: 'No tenant assigned' }, { status: 400 });
    }

    const body = await request.json();
    const fullName = String(body.full_name ?? body.parent_full_name ?? '').trim();
    const email = optionalString(body.email ?? body.parent_email)?.toLowerCase() ?? null;
    const phone = optionalString(body.phone ?? body.parent_phone);
    const address = optionalString(body.address ?? body.parent_address);
    const password = String(body.password ?? body.parent_password ?? '');
    const createPortal =
      body.create_portal === true ||
      body.enable_portal === true ||
      Boolean(password);
    const forceCreate = body.force_create === true;
    const studentId = optionalString(body.student_id);
    const relationship = normalizeRelationship(body.relationship ?? body.relationship_type);
    const isPrimary = body.is_primary !== false;
    const permissions = parsePermissionsBody(body.permissions ?? body);

    if (!fullName) {
      return NextResponse.json({ error: 'Guardian full name is required' }, { status: 400 });
    }

    const { assertPlanAllows } = await import('@/lib/subscription-limits');
    const guardianLimit = await assertPlanAllows(session.admin, session.tenantId, 'guardians');
    if (!guardianLimit.ok) {
      return NextResponse.json(
        {
          error: guardianLimit.message,
          code: guardianLimit.code,
          usage: guardianLimit.usage,
          limit: guardianLimit.limit,
        },
        { status: 403 }
      );
    }

    if (createPortal) {
      if (!email) {
        return NextResponse.json(
          { error: 'Email is required for portal access' },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters' },
          { status: 400 }
        );
      }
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
          error: 'Possible duplicate guardian found. Confirm to create anyway.',
          code: 'DUPLICATE_GUARDIAN',
          matches: duplicates,
        },
        { status: 409 }
      );
    }

    let parent;
    let profileId: string | null = null;
    if (createPortal && email) {
      const created = await createGuardianWithPortal(session.admin, {
        tenantId: session.tenantId,
        fullName,
        email,
        phone,
        address,
        password,
      });
      parent = created.parent;
      profileId = created.profileId;
    } else {
      parent = await createGuardianRecord(session.admin, {
        tenantId: session.tenantId,
        fullName,
        email,
        phone,
        address,
      });
    }

    let link = null;
    if (studentId) {
      const { linkGuardianToStudent, syncStudentDenormalizedGuardian } = await import(
        '@/lib/guardian-server'
      );
      link = await linkGuardianToStudent(session.admin, {
        tenantId: session.tenantId,
        parentId: parent.id,
        studentId,
        relationship,
        isPrimary,
        permissions,
      });
      if (isPrimary) {
        await syncStudentDenormalizedGuardian(session.admin, studentId, {
          name: parent.full_name,
          email: parent.email,
          phone: parent.phone,
          relationship,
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
        action: 'create',
        entityType: 'guardian',
        entityId: parent.id,
        tableName: 'parents',
        historyAction: 'insert',
        details: {
          display_name: fullName,
          create_portal: createPortal,
          student_id: studentId,
        },
        newValues: { parent_id: parent.id, profile_id: profileId, link_id: link?.id ?? null },
      }
    );

    return NextResponse.json(
      {
        guardian: { ...parent, has_portal: Boolean(profileId) },
        link,
      },
      { status: 201 }
    );
  } catch (error) {
    return dashboardError(error, 'Failed to create guardian');
  }
}
