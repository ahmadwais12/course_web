/**
 * Student lifecycle is derived from enrollments + the student row.
 * Completing one class/book must NOT permanently mark the student inactive.
 */

export const STUDENT_LIFECYCLE = [
  'registered',
  'enrolled',
  'active',
  'level_completed',
  'promoted',
  'graduated',
  'dropped',
  'transferred',
  'suspended',
  're_enrolled',
] as const;

export type StudentLifecycleStatus = (typeof STUDENT_LIFECYCLE)[number];

export type EnrollmentSnapshot = {
  status?: string | null;
  enrollment_date?: string | null;
  previous_enrollment_id?: string | null;
  completed_at?: string | null;
  ended_at?: string | null;
};

export function deriveStudentLifecycle(opts: {
  studentStatus?: string | null;
  enrollments: EnrollmentSnapshot[];
}): StudentLifecycleStatus {
  const enrollments = opts.enrollments ?? [];
  const active = enrollments.filter((e) => String(e.status).toLowerCase() === 'active');
  const completed = enrollments.filter((e) => String(e.status).toLowerCase() === 'completed');
  const withdrawn = enrollments.filter((e) => String(e.status).toLowerCase() === 'withdrawn');
  const suspended = enrollments.filter((e) => String(e.status).toLowerCase() === 'suspended');
  const rowStatus = String(opts.studentStatus ?? '').toLowerCase();

  if (active.length) {
    const promoted = active.some((e) => e.previous_enrollment_id);
    if (promoted && completed.length) return 'promoted';
    if (enrollments.length > 1 && completed.length) return 're_enrolled';
    return 'active';
  }

  if (suspended.length && !active.length) return 'suspended';

  if (rowStatus === 'graduated' || (completed.length && !withdrawn.length && !active.length)) {
    // Graduated only when no active work remains and student flagged or all completed
    if (rowStatus === 'graduated' || (completed.length && !enrollments.some((e) => e.status === 'active'))) {
      if (rowStatus === 'transferred') return 'transferred';
      if (rowStatus === 'dropped') return 'dropped';
      if (rowStatus === 'graduated') return 'graduated';
      if (completed.length) return 'level_completed';
    }
  }

  if (rowStatus === 'transferred') return 'transferred';
  if (rowStatus === 'dropped' || (withdrawn.length && !completed.length && !active.length)) {
    return 'dropped';
  }
  if (rowStatus === 'suspended') return 'suspended';
  if (enrollments.length) return 'enrolled';
  if (rowStatus === 'active') return 'registered';
  return 'registered';
}

/** Post-completion retention: among completed enrollments, share that have a next enrollment. */
export function completionRetentionRate(
  enrollments: Array<{
    status?: string | null;
    next_enrollment_id?: string | null;
    previous_enrollment_id?: string | null;
    id?: string;
  }>
): number | null {
  const completed = enrollments.filter((e) => String(e.status).toLowerCase() === 'completed');
  if (!completed.length) return null;
  const continued = completed.filter((e) => {
    if (e.next_enrollment_id) return true;
    return enrollments.some(
      (other) =>
        other.id !== e.id &&
        other.previous_enrollment_id &&
        (other.previous_enrollment_id === e.id ||
          String(other.status).toLowerCase() === 'active')
    );
  }).length;
  return Math.round((continued / completed.length) * 1000) / 10;
}
