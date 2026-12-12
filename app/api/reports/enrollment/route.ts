import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';
import {
  buildExcelBuffer,
  buildSimplePdf,
  excelResponse,
  pdfResponse,
} from '@/lib/report-export';

type EnrollmentRow = {
  id: string;
  student_id: string | null;
  class_id: string | null;
  branch_id: string | null;
  enrollment_date: string | null;
  status: string | null;
  created_at: string | null;
};

type StudentRow = {
  id: string;
  full_name: string | null;
  student_code: string | null;
};

type ClassRow = {
  id: string;
  name: string | null;
};

type ReportRow = {
  id: string;
  student_id: string | null;
  student_name: string;
  student_code: string;
  class_name: string;
  branch_id: string | null;
  enrollment_date: string;
  status: string;
};

const STATUSES = ['active', 'completed', 'withdrawn', 'suspended'] as const;

function parseDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(date: Date) {
  return date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
}

function dayString(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const statusFilter = (searchParams.get('status') ?? '').toLowerCase();
    const branchId = searchParams.get('branch_id') ?? searchParams.get('branchId');
    const format = searchParams.get('format');

    const enrollmentQuery = admin
      .from('student_enrollments')
      .select('id, student_id, class_id, branch_id, enrollment_date, status, created_at');
    const studentQuery = admin.from('students').select('id, full_name, student_code');
    const classQuery = admin.from('classes').select('id, name');

    const [enrollmentRes, studentsRes, classesRes] = await Promise.all([
      tenantId ? enrollmentQuery.eq('tenant_id', tenantId) : enrollmentQuery,
      tenantId ? studentQuery.eq('tenant_id', tenantId) : studentQuery,
      tenantId ? classQuery.eq('tenant_id', tenantId) : classQuery,
    ]);

    const enrollments = (enrollmentRes.data ?? []) as EnrollmentRow[];
    const students = (studentsRes.data ?? []) as StudentRow[];
    const classes = (classesRes.data ?? []) as ClassRow[];

    const studentById = new Map(students.map((row) => [row.id, row]));
    const classById = new Map(classes.map((row) => [row.id, row.name ?? 'Unassigned']));

    const normalized = enrollments
      .map((row): ReportRow => {
        const student = row.student_id ? studentById.get(row.student_id) : null;
        return {
          id: row.id,
          student_id: row.student_id,
          student_name: student?.full_name ?? 'Unknown student',
          student_code: student?.student_code ?? '-',
          class_name: row.class_id ? classById.get(row.class_id) ?? 'Unassigned' : 'Unassigned',
          branch_id: row.branch_id,
          enrollment_date:
            row.enrollment_date?.slice(0, 10) ?? row.created_at?.slice(0, 10) ?? '1970-01-01',
          status: (row.status ?? 'active').toLowerCase(),
        };
      })
      .filter((row) => (!statusFilter ? true : row.status === statusFilter))
      .filter((row) => (!branchId ? true : row.branch_id === branchId));

    const rows = normalized.filter(
      (row) => (!from || row.enrollment_date >= from) && (!to || row.enrollment_date <= to)
    );

    const summary = {
      total: rows.length,
      active: rows.filter((row) => row.status === 'active').length,
      completed: rows.filter((row) => row.status === 'completed').length,
      withdrawn: rows.filter((row) => row.status === 'withdrawn').length,
      suspended: rows.filter((row) => row.status === 'suspended').length,
    };

    let periodComparison: { current: number; previous: number; change: number } | null = null;
    const fromDate = parseDate(from);
    const toDate = parseDate(to);
    if (fromDate && toDate && fromDate <= toDate) {
      const days = Math.floor((toDate.getTime() - fromDate.getTime()) / 86_400_000) + 1;
      const prevTo = new Date(fromDate);
      prevTo.setUTCDate(prevTo.getUTCDate() - 1);
      const prevFrom = new Date(prevTo);
      prevFrom.setUTCDate(prevFrom.getUTCDate() - (days - 1));

      const current = normalized.filter(
        (row) => row.enrollment_date >= dayString(fromDate) && row.enrollment_date <= dayString(toDate)
      ).length;
      const previous = normalized.filter(
        (row) =>
          row.enrollment_date >= dayString(prevFrom) && row.enrollment_date <= dayString(prevTo)
      ).length;
      periodComparison = { current, previous, change: current - previous };
    }

    const now = new Date();
    const byMonth = Array.from({ length: 6 }).map((_, index) => {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
      return {
        key: monthKey(date),
        label: monthLabel(date),
        total: 0,
        active: 0,
        completed: 0,
        withdrawn: 0,
        suspended: 0,
      };
    });
    const monthIndex = new Map(byMonth.map((row, index) => [row.key, index]));
    for (const row of rows) {
      const date = parseDate(row.enrollment_date);
      if (!date) continue;
      const idx = monthIndex.get(monthKey(date));
      if (idx === undefined) continue;
      byMonth[idx].total += 1;
      if (STATUSES.includes(row.status as (typeof STATUSES)[number])) {
        byMonth[idx][row.status as (typeof STATUSES)[number]] += 1;
      }
    }

    if (format === 'xlsx') {
      const workbook = await buildExcelBuffer([
        {
          name: 'Summary',
          rows: [
            {
              ...summary,
              period_current: periodComparison?.current ?? '',
              period_previous: periodComparison?.previous ?? '',
              period_change: periodComparison?.change ?? '',
            },
          ],
        },
        {
          name: 'Enrollments',
          rows: rows.map((row) => ({
            enrollment_date: row.enrollment_date,
            status: row.status,
            student_code: row.student_code,
            student_name: row.student_name,
            class_name: row.class_name,
            branch_id: row.branch_id ?? '-',
          })),
        },
        {
          name: 'By Month',
          rows: byMonth,
        },
      ]);
      return excelResponse(workbook, 'enrollment-report.xlsx');
    }

    if (format === 'pdf') {
      const lines = [
        `Total: ${summary.total}`,
        `Active: ${summary.active}`,
        `Completed: ${summary.completed}`,
        `Withdrawn: ${summary.withdrawn}`,
        `Suspended: ${summary.suspended}`,
        ...(periodComparison
          ? [
              `Current period: ${periodComparison.current}`,
              `Previous period: ${periodComparison.previous}`,
              `Delta: ${periodComparison.change}`,
            ]
          : []),
        '',
        'Enrollment rows:',
        ...rows.map(
          (row) =>
            `${row.enrollment_date} | ${row.status} | ${row.student_code} | ${row.student_name} | ${row.class_name}`
        ),
      ];
      return pdfResponse(buildSimplePdf('Enrollment Report', lines), 'enrollment-report.pdf');
    }

    return NextResponse.json({ summary, periodComparison, rows, byMonth });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load enrollment report');
  }
}
