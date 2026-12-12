import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';
import {
  buildExcelBuffer,
  buildSimplePdf,
  excelResponse,
  pdfResponse,
} from '@/lib/report-export';

type ParentRow = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  profile_id: string | null;
};

type StudentRow = {
  id: string;
  full_name: string | null;
  student_code: string | null;
};

type LinkRow = {
  parent_id: string | null;
  student_id: string | null;
};

type GuardianReportRow = {
  id: string;
  full_name: string;
  phones: string;
  emails: string;
  has_portal: boolean;
  linked_students: number;
  student_names: string;
};

type OrphanRow = {
  student_id: string;
  student_name: string;
  student_code: string;
};

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const parentQuery = admin.from('parents').select('id, full_name, phone, email, profile_id');
    const studentQuery = admin.from('students').select('id, full_name, student_code');
    const linkQuery = admin.from('parent_students').select('parent_id, student_id');

    const [parentsRes, studentsRes, linksRes] = await Promise.all([
      tenantId ? parentQuery.eq('tenant_id', tenantId) : parentQuery,
      tenantId ? studentQuery.eq('tenant_id', tenantId) : studentQuery,
      tenantId ? linkQuery.eq('tenant_id', tenantId) : linkQuery,
    ]);

    const parents = (parentsRes.data ?? []) as ParentRow[];
    const students = (studentsRes.data ?? []) as StudentRow[];
    const links = (linksRes.data ?? []) as LinkRow[];

    const studentById = new Map(students.map((row) => [row.id, row]));
    const linkedStudentsByParent = new Map<string, Set<string>>();
    const linkedStudentIds = new Set<string>();

    for (const link of links) {
      if (!link.parent_id || !link.student_id) continue;
      if (!studentById.has(link.student_id)) continue;
      const bucket = linkedStudentsByParent.get(link.parent_id) ?? new Set<string>();
      bucket.add(link.student_id);
      linkedStudentsByParent.set(link.parent_id, bucket);
      linkedStudentIds.add(link.student_id);
    }

    const rows: GuardianReportRow[] = parents
      .map((parent) => {
        const linkedIds = [...(linkedStudentsByParent.get(parent.id) ?? new Set<string>())];
        const linkedNames = linkedIds
          .map((studentId) => studentById.get(studentId)?.full_name ?? 'Unknown student')
          .join(', ');
        return {
          id: parent.id,
          full_name: parent.full_name ?? 'Unnamed guardian',
          phones: parent.phone ?? '',
          emails: parent.email ?? '',
          has_portal: Boolean(parent.profile_id),
          linked_students: linkedIds.length,
          student_names: linkedNames || 'None',
        };
      })
      .sort((a, b) => b.linked_students - a.linked_students || a.full_name.localeCompare(b.full_name));

    const orphans: OrphanRow[] = students
      .filter((student) => !linkedStudentIds.has(student.id))
      .map((student) => ({
        student_id: student.id,
        student_name: student.full_name ?? 'Unnamed student',
        student_code: student.student_code ?? '-',
      }))
      .sort((a, b) => a.student_name.localeCompare(b.student_name));

    const summary = {
      totalGuardians: rows.length,
      withPortal: rows.filter((row) => row.has_portal).length,
      withoutPortal: rows.filter((row) => !row.has_portal).length,
      multiChild: rows.filter((row) => row.linked_students > 1).length,
      studentsWithoutGuardian: orphans.length,
    };

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    if (format === 'xlsx') {
      const workbook = await buildExcelBuffer([
        {
          name: 'Summary',
          rows: [summary],
        },
        {
          name: 'Guardians',
          rows: rows.map((row) => ({
            guardian_name: row.full_name,
            linked_students: row.linked_students,
            student_names: row.student_names,
            phone: row.phones || '-',
            email: row.emails || '-',
            has_portal: row.has_portal ? 'Yes' : 'No',
          })),
        },
        {
          name: 'Students Without Guardian',
          rows: orphans.map((row) => ({
            student_code: row.student_code,
            student_name: row.student_name,
          })),
        },
      ]);
      return excelResponse(workbook, 'guardian-report.xlsx');
    }

    if (format === 'pdf') {
      const lines = [
        `Total guardians: ${summary.totalGuardians}`,
        `With portal: ${summary.withPortal}`,
        `Without portal: ${summary.withoutPortal}`,
        `Multi child: ${summary.multiChild}`,
        `Students without guardian: ${summary.studentsWithoutGuardian}`,
        '',
        'Guardian rows:',
        ...rows.map(
          (row) =>
            `${row.full_name} | linked ${row.linked_students} | portal ${row.has_portal ? 'yes' : 'no'} | phone ${row.phones || '-'} | email ${row.emails || '-'}`
        ),
        '',
        'Students without guardian:',
        ...orphans.map((row) => `${row.student_code} - ${row.student_name}`),
      ];
      return pdfResponse(buildSimplePdf('Guardian Report', lines), 'guardian-report.pdf');
    }

    return NextResponse.json({ summary, rows, orphans });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load guardian report');
  }
}
