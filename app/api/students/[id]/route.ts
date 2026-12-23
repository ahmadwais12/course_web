import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';
import { listStudentGuardians } from '@/lib/guardian-server';
import { permissionsFromRow, relationshipLabel } from '@/lib/guardian';
import { applyTenantScope, visibleTenantIds } from '@/lib/tenant-scope';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Student id required' }, { status: 400 });
    }

    const { session } = auth;
    let abilities: string[] = [];
    if (!session.isPlatformUser && session.role !== 'admin') {
      const permission = await loadUserAbilities(session.admin, session.userId);
      if (permission.error) return NextResponse.json({ error: 'Unable to verify student permissions' }, { status: 503 });
      abilities = permission.abilities;
      if (!abilities.includes('students.view')) {
        return NextResponse.json({ error: 'Student detail permission required' }, { status: 403 });
      }
    }
    let query = session.admin
      .from('students')
      .select(
        'id, student_code, full_name, first_name, last_name, email, phone, status, enrollment_date, program_id, class_id, student_level, duration_months, total_fees, paid_amount, outstanding_balance, attendance_percentage, average_grade, guardian_name, guardian_email, guardian_phone, guardian_relationship, photo_url, city, gender, date_of_birth, address, notes, tenant_id, profile_id, created_at, updated_at'
      )
      .eq('id', id);

    const tenantIds = await visibleTenantIds(session.admin, session);
    query = applyTenantScope(query, tenantIds);

    const { data: student, error } = await query.maybeSingle();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const linked = await listStudentGuardians(session.admin, id);
    const guardians = linked.map(({ link, parent }) => ({
      link_id: link.id,
      parent_id: link.parent_id,
      relationship: link.relationship_type || link.relationship,
      relationship_label: relationshipLabel(link.relationship_type || link.relationship),
      is_primary: Boolean(link.is_primary),
      relationship_status: link.relationship_status || 'active',
      permissions: permissionsFromRow(link as unknown as Record<string, unknown>),
      parent: parent
        ? {
            id: parent.id,
            full_name: parent.full_name,
            email: parent.email,
            phone: parent.phone,
            address: parent.address,
            occupation: parent.occupation,
            has_portal: Boolean(parent.profile_id),
            profile_id: parent.profile_id,
          }
        : null,
    }));

    const { data: enrollments } = await session.admin
      .from('student_enrollments')
      .select(
        'id, status, enrollment_date, class_id, program_id, course_id, book_id, level, branch_id, ended_at, completed_at, transfer_reason, previous_enrollment_id, remarks, created_at'
      )
      .eq('student_id', id)
      .order('enrollment_date', { ascending: false })
      .limit(50);

    const safeStudent = { ...student } as Record<string, unknown>;
    const canViewFinance = session.isPlatformUser || session.role === 'admin' ||
      abilities.some((name) => ['student_fees.view', 'payments.view', 'finance.view'].includes(name));
    const canViewGuardians = session.isPlatformUser || session.role === 'admin' ||
      abilities.some((name) => ['guardians.view', 'parents.view', 'students.guardians'].includes(name));
    if (!canViewFinance) {
      delete safeStudent.total_fees;
      delete safeStudent.paid_amount;
      delete safeStudent.outstanding_balance;
    }
    if (!canViewGuardians) {
      delete safeStudent.guardian_name;
      delete safeStudent.guardian_email;
      delete safeStudent.guardian_phone;
      guardians.splice(0, guardians.length);
    }

    return NextResponse.json({
      student: safeStudent,
      guardians,
      enrollments: enrollments ?? [],
    });
  } catch (error) {
    return dashboardError(error, 'Failed to load student');
  }
}
