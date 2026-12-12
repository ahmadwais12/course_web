import type { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { logAccountWork, type AuditContext } from '@/lib/audit';
import { notifyGuardiansForStudent } from '@/lib/guardian-notify';

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

export type EnrollmentAction =
  | 'enroll'
  | 'complete'
  | 'withdraw'
  | 'suspend'
  | 'transfer'
  | 're_enroll'
  | 'graduate';

const ACTION_STATUS: Record<EnrollmentAction, string> = {
  enroll: 'active',
  complete: 'completed',
  withdraw: 'withdrawn',
  suspend: 'suspended',
  transfer: 'withdrawn',
  re_enroll: 'active',
  graduate: 'completed',
};

export async function closeEnrollment(
  admin: AdminClient,
  enrollmentId: string,
  opts: {
    action: EnrollmentAction;
    reason?: string | null;
    endedAt?: string | null;
  }
) {
  const today = opts.endedAt || new Date().toISOString().slice(0, 10);
  const status = ACTION_STATUS[opts.action];
  const patch: Record<string, unknown> = {
    status,
    ended_at: today,
    transfer_reason: opts.reason || null,
    updated_at: new Date().toISOString(),
  };
  if (opts.action === 'complete' || opts.action === 'graduate') {
    patch.completed_at = today;
  }

  const { data: previous } = await admin
    .from('student_enrollments')
    .select('*')
    .eq('id', enrollmentId)
    .maybeSingle();

  const { data, error } = await admin
    .from('student_enrollments')
    .update(patch)
    .eq('id', enrollmentId)
    .select('*')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return { previous, current: data };
}

export async function openEnrollment(
  admin: AdminClient,
  opts: {
    tenantId: string | null;
    studentId: string;
    classId?: string | null;
    academicYearId?: string | null;
    programId?: string | null;
    courseId?: string | null;
    bookId?: string | null;
    level?: string | null;
    branchId?: string | null;
    enrollmentDate?: string | null;
    previousEnrollmentId?: string | null;
    createdBy?: string | null;
    remarks?: string | null;
    status?: string;
  }
) {
  const now = new Date().toISOString();
  const payload: Record<string, unknown> = {
    tenant_id: opts.tenantId,
    student_id: opts.studentId,
    class_id: opts.classId || null,
    academic_year_id: opts.academicYearId || null,
    program_id: opts.programId || null,
    course_id: opts.courseId || null,
    book_id: opts.bookId || null,
    level: opts.level || null,
    branch_id: opts.branchId || opts.tenantId || null,
    enrollment_date: opts.enrollmentDate || now.slice(0, 10),
    previous_enrollment_id: opts.previousEnrollmentId || null,
    created_by: opts.createdBy || null,
    remarks: opts.remarks || null,
    status: opts.status || 'active',
    created_at: now,
    updated_at: now,
  };

  let insert = await admin.from('student_enrollments').insert(payload).select('*').single();
  if (
    insert.error &&
    /branch_id|program_id|course_id|book_id|level|previous_enrollment|created_by/i.test(
      insert.error.message
    )
  ) {
    insert = await admin
      .from('student_enrollments')
      .insert({
        tenant_id: opts.tenantId,
        student_id: opts.studentId,
        class_id: opts.classId || null,
        academic_year_id: opts.academicYearId || null,
        enrollment_date: opts.enrollmentDate || now.slice(0, 10),
        status: opts.status || 'active',
        remarks: opts.remarks || null,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
  }
  if (insert.error) throw new Error(insert.error.message);
  return insert.data;
}

/**
 * Transfer / promote / re-enroll: close previous enrollment row, open a new one.
 * Preserves history — never overwrites the prior row's class/book.
 */
export async function transitionEnrollment(
  admin: AdminClient,
  audit: AuditContext,
  opts: {
    action: EnrollmentAction;
    studentId: string;
    currentEnrollmentId?: string | null;
    tenantId: string | null;
    classId?: string | null;
    academicYearId?: string | null;
    programId?: string | null;
    courseId?: string | null;
    bookId?: string | null;
    level?: string | null;
    branchId?: string | null;
    reason?: string | null;
    remarks?: string | null;
    studentName?: string | null;
  }
) {
  let closed = null as { previous: unknown; current: unknown } | null;
  if (opts.currentEnrollmentId) {
    closed = await closeEnrollment(admin, opts.currentEnrollmentId, {
      action: opts.action,
      reason: opts.reason,
    });
  }

  let opened = null as unknown;
  if (
    opts.action === 'enroll' ||
    opts.action === 're_enroll' ||
    opts.action === 'transfer' ||
    opts.action === 'complete'
  ) {
    // complete can optionally open next level if class provided
    if (opts.action !== 'complete' || opts.classId || opts.bookId || opts.level) {
      if (opts.action !== 'complete' || opts.classId || opts.bookId) {
        opened = await openEnrollment(admin, {
          tenantId: opts.tenantId,
          studentId: opts.studentId,
          classId: opts.classId,
          academicYearId: opts.academicYearId,
          programId: opts.programId,
          courseId: opts.courseId,
          bookId: opts.bookId,
          level: opts.level,
          branchId: opts.branchId,
          previousEnrollmentId: opts.currentEnrollmentId,
          createdBy: audit.userId,
          remarks: opts.remarks,
        });
      }
    }
  }

  await logAccountWork(audit, {
    action: opts.action,
    entityType: 'enrollment',
    entityId:
      (opened as { id?: string } | null)?.id ||
      opts.currentEnrollmentId ||
      opts.studentId,
    tableName: 'student_enrollments',
    historyAction: opts.currentEnrollmentId ? 'update' : 'insert',
    details: {
      student_id: opts.studentId,
      action: opts.action,
      reason: opts.reason,
    },
    oldValues: (closed?.previous as Record<string, unknown> | null) ?? null,
    newValues: (opened as Record<string, unknown> | null) ??
      ((closed?.current as Record<string, unknown> | null) ?? null),
  });

  const name = opts.studentName || 'Student';
  const messages: Record<EnrollmentAction, string> = {
    enroll: `${name} was enrolled in a new class.`,
    complete: `${name} completed a level/book.`,
    withdraw: `${name} was withdrawn from enrollment.`,
    suspend: `${name}'s enrollment was suspended.`,
    transfer: `${name} was transferred to another class or branch.`,
    re_enroll: `${name} was re-enrolled.`,
    graduate: `${name} graduated.`,
  };

  await notifyGuardiansForStudent({
    admin,
    studentId: opts.studentId,
    channel: 'enrollment',
    title: `Enrollment update: ${opts.action.replaceAll('_', ' ')}`,
    message: messages[opts.action],
    actionUrl: '/guardian/children',
    data: { action: opts.action, reason: opts.reason },
  });

  // Sync student status carefully: one closed enrollment must NOT force the
  // student inactive/dropped/graduated if they still have other active enrollments.
  const { count: activeCount } = await admin
    .from('student_enrollments')
    .select('id', { count: 'exact', head: true })
    .eq('student_id', opts.studentId)
    .eq('status', 'active');

  if ((activeCount ?? 0) > 0 || opts.action === 're_enroll' || opts.action === 'enroll') {
    await admin.from('students').update({ status: 'active' }).eq('id', opts.studentId);
  } else if (opts.action === 'graduate') {
    await admin.from('students').update({ status: 'graduated' }).eq('id', opts.studentId);
  } else if (opts.action === 'transfer') {
    await admin.from('students').update({ status: 'transferred' }).eq('id', opts.studentId);
  } else if (opts.action === 'withdraw') {
    await admin.from('students').update({ status: 'dropped' }).eq('id', opts.studentId);
  } else if (opts.action === 'suspend') {
    await admin.from('students').update({ status: 'suspended' }).eq('id', opts.studentId);
  }

  // Link previous → next when a new enrollment was opened (column may be absent).
  const openedId = (opened as { id?: string } | null)?.id;
  if (opts.currentEnrollmentId && openedId) {
    const link = await admin
      .from('student_enrollments')
      .update({ next_enrollment_id: openedId })
      .eq('id', opts.currentEnrollmentId);
    if (link.error && !/next_enrollment_id|column/i.test(link.error.message)) {
      console.error('[enrollment] next link', link.error.message);
    }
  }

  return { closed, opened };
}
