import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { num, str } from '@/lib/portal-api';
import { applyTenantScope, visibleTenantIds } from '@/lib/tenant-scope';

type TeacherRow = {
  id: string;
  profile_id: string | null;
  employee_code: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  department_id: string | null;
  qualification: string | null;
  specialization: string | null;
  experience_years: number | null;
  join_date: string | null;
  status: string | null;
  workload_hours: number | null;
  photo_url: string | null;
};

type UserRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  department: string | null;
  status: string | null;
  avatar_url: string | null;
};

type LinkRow = { teacher_id: string | null; subject_id: string | null };

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin } = auth.session;
    const tenantIds = await visibleTenantIds(admin, auth.session);

    const teacherQuery = applyTenantScope(
      admin
        .from('teachers')
        .select(
          'id, profile_id, employee_code, full_name, email, phone, department_id, qualification, specialization, experience_years, join_date, status, workload_hours, photo_url'
        )
        .order('full_name', { ascending: true }),
      tenantIds
    );
    const userQuery = applyTenantScope(
      admin
        .from('users')
        .select('id, full_name, email, phone, role, department, status, avatar_url')
        .eq('role', 'teacher'),
      tenantIds
    );
    const deptQuery = applyTenantScope(admin.from('departments').select('id, name'), tenantIds);
    const linkQuery = applyTenantScope(
      admin.from('class_subjects').select('teacher_id, subject_id'),
      tenantIds
    );
    const classQuery = applyTenantScope(admin.from('classes').select('id, teacher_id'), tenantIds);

    const [
      { data: teacherData, error },
      { data: userData },
      { data: deptData },
      { data: linkData },
      { data: classData },
    ] = await Promise.all([teacherQuery, userQuery, deptQuery, linkQuery, classQuery]);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const deptNames = new Map(
      ((deptData ?? []) as { id: string; name: string }[]).map((row) => [row.id, row.name])
    );

    const subjectCount = new Map<string, Set<string>>();
    for (const row of (linkData ?? []) as LinkRow[]) {
      if (!row.teacher_id) continue;
      const set = subjectCount.get(row.teacher_id) ?? new Set<string>();
      if (row.subject_id) set.add(row.subject_id);
      subjectCount.set(row.teacher_id, set);
    }
    const classCount = new Map<string, number>();
    for (const row of (classData ?? []) as { id: string; teacher_id: string | null }[]) {
      if (row.teacher_id) classCount.set(row.teacher_id, (classCount.get(row.teacher_id) ?? 0) + 1);
    }

    const teachers = (teacherData ?? []) as TeacherRow[];
    const linkedProfiles = new Set(teachers.map((row) => row.profile_id).filter(Boolean) as string[]);
    const users = ((userData ?? []) as UserRow[]).filter((row) => !linkedProfiles.has(row.id));
    const linkedProfileIds = [...linkedProfiles];
    const avatarByUser = new Map<string, string>();
    if (linkedProfileIds.length) {
      const { data: profileRows } = await admin
        .from('users')
        .select('id, avatar_url')
        .in('id', linkedProfileIds);
      for (const profile of (profileRows ?? []) as { id: string; avatar_url: string | null }[]) {
        if (profile.avatar_url) avatarByUser.set(profile.id, profile.avatar_url);
      }
    }

    const rows = [
      ...teachers.map((row) => ({
        id: row.id,
        profileId: row.profile_id,
        code: str(row.employee_code) ?? '—',
        name: row.full_name || row.email || '—',
        email: row.email,
        phone: row.phone,
        department: row.department_id ? deptNames.get(row.department_id) ?? '—' : '—',
        qualification: row.qualification,
        specialization: row.specialization,
        experienceYears: num(row.experience_years),
        joinDate: row.join_date,
        status: row.status ?? 'active',
        workloadHours: num(row.workload_hours),
        photoUrl:
          row.photo_url ??
          (row.profile_id ? avatarByUser.get(row.profile_id) ?? null : null),
        subjects: subjectCount.get(row.id)?.size ?? 0,
        classes: classCount.get(row.id) ?? 0,
        source: 'teacher_profile' as const,
      })),
      ...users.map((row) => ({
        id: row.id,
        profileId: row.id,
        code: '—',
        name: row.full_name || row.email || '—',
        email: row.email,
        phone: row.phone,
        department: row.department ?? '—',
        qualification: null,
        specialization: null,
        experienceYears: 0,
        joinDate: null,
        status: row.status ?? 'active',
        workloadHours: 0,
        photoUrl: row.avatar_url,
        subjects: subjectCount.get(row.id)?.size ?? 0,
        classes: classCount.get(row.id) ?? 0,
        source: 'user_profile' as const,
      })),
    ].sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ rows });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load teachers');
  }
}
