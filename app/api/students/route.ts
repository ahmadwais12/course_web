import { NextResponse } from 'next/server';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { logAccountWork } from '@/lib/audit';
import { createInAppNotification } from '@/lib/notify';
import { requestMeta } from '@/lib/system-access';
import { RELATIONSHIP_TYPES, normalizeRelationship } from '@/lib/guardian';
import {
  createGuardianRecord,
  createGuardianWithPortal,
  findDuplicateGuardians,
  getParentById,
  linkGuardianToStudent,
  parseGuardianMode,
  parsePermissionsBody,
  syncStudentDenormalizedGuardian,
  type GuardianMode,
} from '@/lib/guardian-server';
import { applyTenantScope, resolveWritableTenantId, visibleTenantIds } from '@/lib/tenant-scope';

const RELATIONSHIPS = new Set(RELATIONSHIP_TYPES.map((item) => item.value));
const GENDERS = new Set(['Male', 'Female', 'Other']);

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: '' };
  return { first: parts[0], last: parts.slice(1).join(' ') };
}

function studentCode() {
  const stamp = Date.now().toString().slice(-5);
  return `STU-${stamp}`;
}

function optionalString(value: unknown): string | null {
  const s = String(value ?? '').trim();
  return s ? s : null;
}

function optionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function GET() {
  try {
    const access = await requireDashboardUser();
    if (!access.ok) return access.response;
    const supabase = access.session.admin;
    if (!access.session.isPlatformUser && access.session.role !== 'admin') {
      const permission = await loadUserAbilities(supabase, access.session.userId);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify student permissions' }, { status: 503 });
      if (!permission.abilities.includes('students.view')) {
        return NextResponse.json({ error: 'Student directory access required' }, { status: 403 });
      }
    }
    const tenantIds = await visibleTenantIds(supabase, access.session);
    let query = applyTenantScope(
      supabase
        .from('students')
        .select('id, student_code, full_name, email, phone, status, enrollment_date, program_id, photo_url, profile_id')
        .order('created_at', { ascending: false })
        .limit(100),
      tenantIds
    );

    let { data, error } = await query.is('deleted_at', null);
    if (error && /deleted_at/i.test(error.message)) {
      const retryQuery = applyTenantScope(
        supabase
          .from('students')
          .select('id, student_code, full_name, email, phone, status, enrollment_date, program_id, photo_url, profile_id')
          .order('created_at', { ascending: false })
          .limit(100),
        tenantIds
      );
      const retry = await retryQuery;
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows = (data ?? []) as Array<{
      profile_id?: string | null;
      photo_url?: string | null;
      [key: string]: unknown;
    }>;
    const profileIds = rows.map((row) => row.profile_id).filter(Boolean) as string[];
    const avatarById = new Map<string, string>();
    if (profileIds.length) {
      const { data: profiles } = await supabase
        .from('users')
        .select('id, avatar_url')
        .in('id', profileIds);
      for (const profile of (profiles ?? []) as { id: string; avatar_url: string | null }[]) {
        if (profile.avatar_url) avatarById.set(profile.id, profile.avatar_url);
      }
    }

    return NextResponse.json(
      rows.map((row) => ({
        ...row,
        photo_url:
          row.photo_url ??
          (row.profile_id ? avatarById.get(row.profile_id) ?? null : null),
      }))
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch students';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Create a student account. Guardian linking is optional:
 * - none: student only
 * - new: create guardian + portal credentials
 * - new_no_portal: guardian record without login
 * - existing: link an existing parents row
 */
export async function POST(request: Request) {
  try {
    const access = await requireDashboardUser();
    if (!access.ok) return access.response;
    const actor = { id: access.session.userId };
    if (!access.session.isPlatformUser && access.session.role !== 'admin') {
      const permission = await loadUserAbilities(access.session.admin, actor.id);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify student permissions' }, { status: 503 });
      const allowed = ['students.create', 'enrollment.create', 'admissions.create', 'admissions_enrollment.create'];
      if (!allowed.some((name) => permission.abilities.includes(name))) {
        return NextResponse.json({ error: 'Student creation permission required' }, { status: 403 });
      }
    }

    const body = await request.json();
    const studentName = String(body.student_full_name ?? body.full_name ?? '').trim();
    const studentEmail = String(body.student_email ?? '').trim().toLowerCase();
    const studentPhone = String(body.student_phone ?? '').trim();
    const studentPassword = String(body.student_password ?? '');
    const studentAddress = optionalString(body.student_address);
    const city = optionalString(body.city);
    const gender = String(body.gender ?? '').trim();
    const dateOfBirth = optionalString(body.date_of_birth);
    const enrollmentDate =
      optionalString(body.enrollment_date) || new Date().toISOString().slice(0, 10);
    const fatherName = optionalString(body.father_name);
    const tazkiraNumber = optionalString(body.tazkira_number);

    const programId = optionalString(body.program_id);
    const classId = optionalString(body.class_id);
    const durationMonths = optionalNumber(body.duration_months);
    const studentLevel = optionalString(body.student_level);
    const totalFees = optionalNumber(body.total_fees) ?? 0;
    const discountPercentage = optionalNumber(body.discount_percentage) ?? 0;
    const notes = optionalString(body.notes);

    const guardianMode: GuardianMode = parseGuardianMode(
      body.guardian_mode ?? body.parent_mode
    );
    const parentName = String(body.parent_full_name ?? '').trim();
    const parentEmail = String(body.parent_email ?? '').trim().toLowerCase();
    const parentPhone = String(body.parent_phone ?? '').trim();
    const parentPassword = String(body.parent_password ?? '');
    const parentAddress = optionalString(body.parent_address);
    const existingParentId = optionalString(body.parent_id ?? body.existing_parent_id);
    const forceCreateGuardian = body.force_create_guardian === true;
    const relationship = normalizeRelationship(body.relationship ?? 'guardian');
    const permissions = parsePermissionsBody(body.guardian_permissions ?? body);
    const tenantIdBody = body.tenant_id ? String(body.tenant_id) : null;

    if (!studentName || !studentEmail || !studentPassword) {
      return NextResponse.json(
        { error: 'Student full name, email, and password are required' },
        { status: 400 }
      );
    }
    if (!studentPhone) {
      return NextResponse.json({ error: 'Student phone is required' }, { status: 400 });
    }
    if (studentPassword.length < 8) {
      return NextResponse.json(
        { error: 'Student password must be at least 8 characters' },
        { status: 400 }
      );
    }

    if (guardianMode === 'new') {
      if (!parentName || !parentEmail || !parentPassword) {
        return NextResponse.json(
          { error: 'Guardian full name, email, and password are required' },
          { status: 400 }
        );
      }
      if (!parentPhone) {
        return NextResponse.json({ error: 'Guardian phone is required' }, { status: 400 });
      }
      if (parentPassword.length < 8) {
        return NextResponse.json(
          { error: 'Guardian password must be at least 8 characters' },
          { status: 400 }
        );
      }
      if (studentEmail === parentEmail) {
        return NextResponse.json(
          { error: 'Student and guardian must use different emails' },
          { status: 400 }
        );
      }
    } else if (guardianMode === 'new_no_portal') {
      if (!parentName) {
        return NextResponse.json(
          { error: 'Guardian full name is required' },
          { status: 400 }
        );
      }
    } else if (guardianMode === 'existing') {
      if (!existingParentId) {
        return NextResponse.json(
          { error: 'Select an existing guardian to link' },
          { status: 400 }
        );
      }
    }

    if (guardianMode !== 'none' && !RELATIONSHIPS.has(relationship)) {
      return NextResponse.json({ error: 'Invalid guardian relationship' }, { status: 400 });
    }
    if (gender && !GENDERS.has(gender)) {
      return NextResponse.json({ error: 'Invalid gender' }, { status: 400 });
    }
    if (!programId) {
      return NextResponse.json({ error: 'Program is required' }, { status: 400 });
    }
    if (durationMonths == null || durationMonths <= 0) {
      return NextResponse.json({ error: 'Duration is required' }, { status: 400 });
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      return NextResponse.json({ error: 'Discount must be between 0 and 100' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const writable = await resolveWritableTenantId(admin, access.session, tenantIdBody);
    if ('error' in writable) {
      return NextResponse.json({ error: writable.error }, { status: writable.status });
    }
    const tenantId = writable.tenantId;

    if (programId) {
      const { data: program } = await admin
        .from('programs')
        .select('id, tenant_id')
        .eq('id', programId)
        .maybeSingle();
      if (!program) {
        return NextResponse.json({ error: 'Program not found' }, { status: 400 });
      }
      if (program.tenant_id && program.tenant_id !== tenantId) {
        return NextResponse.json(
          { error: 'Program does not belong to the selected business or branch' },
          { status: 400 }
        );
      }
    }
    if (classId) {
      const { data: classRow } = await admin
        .from('classes')
        .select('id, tenant_id')
        .eq('id', classId)
        .maybeSingle();
      if (!classRow) {
        return NextResponse.json({ error: 'Class not found' }, { status: 400 });
      }
      if (classRow.tenant_id && classRow.tenant_id !== tenantId) {
        return NextResponse.json(
          { error: 'Class does not belong to the selected business or branch' },
          { status: 400 }
        );
      }
    }

    const { assertPlanAllows } = await import('@/lib/subscription-limits');
    const studentLimit = await assertPlanAllows(admin, tenantId, 'students');
    if (!studentLimit.ok) {
      return NextResponse.json(
        {
          error: studentLimit.message,
          code: studentLimit.code,
          usage: studentLimit.usage,
          limit: studentLimit.limit,
        },
        { status: 403 }
      );
    }
    if (guardianMode === 'new' || guardianMode === 'new_no_portal') {
      const guardianLimit = await assertPlanAllows(admin, tenantId, 'guardians');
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
    }

    if (
      (guardianMode === 'new' || guardianMode === 'new_no_portal') &&
      !forceCreateGuardian
    ) {
      const duplicates = await findDuplicateGuardians(admin, {
        tenantId,
        email: parentEmail || null,
        phone: parentPhone || null,
        fullName: parentName || null,
      });
      if (duplicates.length) {
        return NextResponse.json(
          {
            error: 'Possible duplicate guardian found. Confirm to create anyway.',
            code: 'DUPLICATE_GUARDIAN',
            matches: duplicates,
          },
          { status: 409 }
        );
      }
    }

    let existingParent = null;
    if (guardianMode === 'existing') {
      existingParent = await getParentById(admin, existingParentId!);
      if (!existingParent || existingParent.tenant_id !== tenantId) {
        return NextResponse.json({ error: 'Guardian not found' }, { status: 404 });
      }
    }

    const { first: studentFirst, last: studentLast } = splitName(studentName);
    const code = studentCode();
    const meta = requestMeta(request);

    let studentAuthId: string | null = null;
    let parentAuthId: string | null = null;

    const cleanupAuth = async () => {
      if (studentAuthId) {
        await admin.auth.admin.deleteUser(studentAuthId).catch(() => undefined);
      }
      if (parentAuthId) {
        await admin.auth.admin.deleteUser(parentAuthId).catch(() => undefined);
      }
    };

    const { data: studentAuth, error: studentAuthError } = await admin.auth.admin.createUser({
      email: studentEmail,
      password: studentPassword,
      email_confirm: true,
      user_metadata: { full_name: studentName, role: 'student' },
    });
    if (studentAuthError || !studentAuth.user) {
      return NextResponse.json(
        { error: studentAuthError?.message || 'Failed to create student login' },
        { status: 500 }
      );
    }
    studentAuthId = studentAuth.user.id;

    const studentUserPayload: Record<string, unknown> = {
      id: studentAuthId,
      email: studentEmail,
      full_name: studentName,
      phone: studentPhone || null,
      address: studentAddress,
      role: 'student',
      tenant_id: tenantId,
      is_active: true,
      father_name: fatherName,
      tazkira_number: tazkiraNumber,
    };

    let studentUserError = (await admin.from('users').upsert(studentUserPayload)).error;
    if (studentUserError && /father_name|tazkira_number|address/i.test(studentUserError.message)) {
      studentUserError = (
        await admin.from('users').upsert({
          id: studentAuthId,
          email: studentEmail,
          full_name: studentName,
          phone: studentPhone || null,
          role: 'student',
          tenant_id: tenantId,
          is_active: true,
        })
      ).error;
    }
    if (studentUserError) {
      await cleanupAuth();
      return NextResponse.json({ error: studentUserError.message }, { status: 500 });
    }

    const denormGuardian =
      guardianMode === 'none'
        ? {
            guardian_name: null as string | null,
            guardian_email: null as string | null,
            guardian_phone: null as string | null,
            guardian_relationship: null as string | null,
          }
        : guardianMode === 'existing'
          ? {
              guardian_name: existingParent?.full_name ?? null,
              guardian_email: existingParent?.email ?? null,
              guardian_phone: existingParent?.phone ?? null,
              guardian_relationship: relationship,
            }
          : {
              guardian_name: parentName || null,
              guardian_email: parentEmail || null,
              guardian_phone: parentPhone || null,
              guardian_relationship: relationship,
            };

    const studentPayload: Record<string, unknown> = {
      profile_id: studentAuthId,
      tenant_id: tenantId,
      student_code: code,
      full_name: studentName,
      first_name: studentFirst || null,
      last_name: studentLast || null,
      email: studentEmail,
      phone: studentPhone || null,
      address: studentAddress,
      city,
      gender: gender || null,
      date_of_birth: dateOfBirth,
      enrollment_date: enrollmentDate,
      status: 'active',
      ...denormGuardian,
      program_id: programId,
      class_id: classId,
      duration_months: durationMonths,
      student_level: studentLevel,
      total_fees: totalFees,
      discount_percentage: discountPercentage,
      notes,
    };

    let studentInsert = await admin
      .from('students')
      .insert(studentPayload)
      .select('id, student_code, full_name, email, phone, status, enrollment_date')
      .single();

    if (
      studentInsert.error &&
      /city|program_id|class_id|duration_months|student_level|total_fees|discount_percentage|notes|guardian_/i.test(
        studentInsert.error.message
      )
    ) {
      studentInsert = await admin
        .from('students')
        .insert({
          profile_id: studentAuthId,
          tenant_id: tenantId,
          student_code: code,
          full_name: studentName,
          first_name: studentFirst || null,
          last_name: studentLast || null,
          email: studentEmail,
          phone: studentPhone || null,
          address: studentAddress,
          gender: gender || null,
          date_of_birth: dateOfBirth,
          enrollment_date: enrollmentDate,
          status: 'active',
          ...denormGuardian,
        })
        .select('id, student_code, full_name, email, phone, status, enrollment_date')
        .single();
    }

    if (studentInsert.error || !studentInsert.data) {
      await cleanupAuth();
      return NextResponse.json(
        { error: studentInsert.error?.message || 'Failed to create student record' },
        { status: 500 }
      );
    }
    const studentRow = studentInsert.data;

    let parentRow: { id: string; full_name: string | null; email: string | null } | null =
      null;

    try {
      if (guardianMode === 'new') {
        const created = await createGuardianWithPortal(admin, {
          tenantId,
          fullName: parentName,
          email: parentEmail,
          phone: parentPhone || null,
          address: parentAddress,
          password: parentPassword,
        });
        parentAuthId = created.profileId;
        parentRow = created.parent;
        await linkGuardianToStudent(admin, {
          tenantId,
          parentId: created.parent.id,
          studentId: studentRow.id,
          relationship,
          isPrimary: true,
          permissions,
        });
      } else if (guardianMode === 'new_no_portal') {
        const created = await createGuardianRecord(admin, {
          tenantId,
          fullName: parentName,
          email: parentEmail || null,
          phone: parentPhone || null,
          address: parentAddress,
        });
        parentRow = created;
        await linkGuardianToStudent(admin, {
          tenantId,
          parentId: created.id,
          studentId: studentRow.id,
          relationship,
          isPrimary: true,
          permissions,
        });
      } else if (guardianMode === 'existing' && existingParent) {
        parentRow = existingParent;
        await linkGuardianToStudent(admin, {
          tenantId,
          parentId: existingParent.id,
          studentId: studentRow.id,
          relationship,
          isPrimary: true,
          permissions,
        });
        await syncStudentDenormalizedGuardian(admin, studentRow.id, {
          name: existingParent.full_name,
          email: existingParent.email,
          phone: existingParent.phone,
          relationship,
        });
      }
    } catch (guardianError) {
      await admin.from('students').delete().eq('id', studentRow.id);
      await cleanupAuth();
      const message =
        guardianError instanceof Error
          ? guardianError.message
          : 'Failed to create or link guardian';
      return NextResponse.json(
        {
          error: /parents|42P01/i.test(message)
            ? 'Parents table missing. Apply migration 20261103_parents_table.sql'
            : message,
        },
        { status: 500 }
      );
    }

    await logAccountWork(
      {
        admin,
        userId: actor.id,
        tenantId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
      {
        action: 'create',
        entityType: 'student',
        entityId: studentRow.id,
        tableName: 'students',
        historyAction: 'insert',
        details: {
          display_name: studentName,
          parent_name: parentRow?.full_name ?? null,
          student_code: code,
          program_id: programId,
          guardian_mode: guardianMode,
        },
        newValues: {
          student_id: studentRow.id,
          parent_id: parentRow?.id ?? null,
          relationship: guardianMode === 'none' ? null : relationship,
          guardian_mode: guardianMode,
        },
      }
    );

    await createInAppNotification({
      admin,
      userId: actor.id,
      tenantId,
      title: parentRow ? 'Student & guardian created' : 'Student created',
      message: parentRow
        ? `${studentName} (${code}) linked with guardian ${parentRow.full_name}.`
        : `${studentName} (${code}) registered without a guardian.`,
      type: 'academic',
      priority: 'normal',
      actionUrl: `/students/${studentRow.id}`,
      data: { student_id: studentRow.id, parent_id: parentRow?.id ?? null },
    });
    if (studentAuthId) {
      await createInAppNotification({
        admin,
        userId: studentAuthId,
        tenantId,
        title: 'Welcome to Pouyan',
        message: `Your student account is ready. Student code: ${code}.`,
        type: 'system',
        priority: 'normal',
        actionUrl: '/dashboard',
      });
    }
    if (parentAuthId) {
      await createInAppNotification({
        admin,
        userId: parentAuthId,
        tenantId,
        title: 'Guardian account ready',
        message: `You are linked as ${relationship} for ${studentName}.`,
        type: 'system',
        priority: 'normal',
        actionUrl: '/guardian',
      });
    }

    return NextResponse.json(
      {
        student: studentRow,
        parent: parentRow
          ? {
              id: parentRow.id,
              full_name: parentRow.full_name,
              email: parentRow.email,
            }
          : null,
        relationship: guardianMode === 'none' ? null : relationship,
        guardian_mode: guardianMode,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create student';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
