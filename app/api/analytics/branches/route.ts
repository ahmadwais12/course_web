import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';
import { completionRetentionRate } from '@/lib/student-lifecycle';

type JsonRow = Record<string, unknown>;

const STUDENT_STATUSES = ['active', 'inactive', 'graduated', 'suspended', 'transferred', 'dropped'] as const;
const NON_STAFF_ROLES = new Set(['student', 'guardian', 'parent']);

function toNum(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function toIsoDate(value: unknown): string {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';
  return raw.slice(0, 10);
}

function getWeekdayLabel(date: Date): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()] ?? 'Sun';
}

function getSeason(month: number): 'Winter' | 'Spring' | 'Summer' | 'Autumn' {
  if (month === 12 || month === 1 || month === 2) return 'Winter';
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  return 'Autumn';
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthRange(from: string, to: string): string[] {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  const keys: string[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);
  while (cursor <= endMonth) {
    keys.push(monthKey(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return keys;
}

function parseDateInput(value: string | null, fallback: Date): string {
  if (!value) return fallback.toISOString().slice(0, 10);
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return fallback.toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

function isMissingRelationError(message: string): boolean {
  return /relation .* does not exist|schema cache|42P01/i.test(message);
}

function isMissingColumnError(message: string): boolean {
  return /column .* does not exist|Could not find the '.*' column|42703/i.test(message);
}

async function safeSelect({
  admin,
  table,
  columns,
  fallbackColumns,
}: {
  admin: any;
  table: string;
  columns: string;
  fallbackColumns?: string;
}): Promise<{ rows: JsonRow[]; available: boolean }> {
  const run = async (selectColumns: string) => admin.from(table).select(selectColumns);
  const first = await run(columns);
  if (!first.error) return { rows: (first.data ?? []) as JsonRow[], available: true };
  if (isMissingRelationError(first.error.message)) return { rows: [], available: false };
  if (fallbackColumns && isMissingColumnError(first.error.message)) {
    const retry = await run(fallbackColumns);
    if (!retry.error) return { rows: (retry.data ?? []) as JsonRow[], available: true };
    if (isMissingRelationError(retry.error.message)) return { rows: [], available: false };
    throw new Error(`${table}: ${retry.error.message}`);
  }
  throw new Error(`${table}: ${first.error.message}`);
}

function avg(values: number[]): number | null {
  if (!values.length) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

function statusOf(row: JsonRow, key = 'status'): string {
  return String(row[key] ?? '').toLowerCase();
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const params = new URL(request.url).searchParams;
    const branchIdParam = params.get('branch_id');
    const businessIdParam = params.get('business_id');
    const courseIdFilter = params.get('course_id');
    const programIdFilter = params.get('program_id');
    const bookIdFilter = params.get('book_id');
    const classIdFilter = params.get('class_id');
    const studentStatusFilter = (params.get('status') ?? '').toLowerCase();
    const genderFilter = (params.get('gender') ?? '').toLowerCase();
    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const from = parseDateInput(params.get('from'), defaultFrom);
    const to = parseDateInput(params.get('to'), now);

    const { rows: tenantRows } = await safeSelect({
      admin,
      table: 'tenants',
      columns: 'id, name, organization_type, parent_tenant_id',
    });
    const allBranches = tenantRows.filter((row) => row.organization_type === 'branch');
    const currentTenant = tenantId ? tenantRows.find((row) => row.id === tenantId) : null;
    const tenantType = String(currentTenant?.organization_type ?? '');
    const forcedBranchId = tenantType === 'branch' ? tenantId : null;

    let visibleBranches = allBranches;
    if (tenantType === 'central' && tenantId) {
      visibleBranches = allBranches.filter((row) => row.parent_tenant_id === tenantId);
    } else if (tenantType === 'branch' && tenantId) {
      visibleBranches = allBranches.filter((row) => row.id === tenantId);
    } else if (businessIdParam) {
      visibleBranches = allBranches.filter((row) => row.parent_tenant_id === businessIdParam);
    }

    const visibleBranchIds = new Set(visibleBranches.map((row) => String(row.id)));
    const requestedBranchId = forcedBranchId || branchIdParam;
    if (requestedBranchId && !visibleBranchIds.has(requestedBranchId)) {
      return NextResponse.json({ error: 'Branch is outside your tenant scope' }, { status: 403 });
    }

    const scopedBranchIds = requestedBranchId
      ? visibleBranches.filter((row) => row.id === requestedBranchId).map((row) => String(row.id))
      : visibleBranches.map((row) => String(row.id));
    const scopeSet = new Set(scopedBranchIds);

    const filterByScope = (rows: JsonRow[], keys: string[]) =>
      rows.filter((row) => keys.some((key) => (typeof row[key] === 'string' ? scopeSet.has(String(row[key])) : false)));

    const [
      studentsData,
      enrollmentsData,
      paymentsData,
      teachersData,
      classesData,
      coursesData,
      programsData,
      booksData,
      usersData,
      expensesData,
      attendanceData,
      gradesData,
      invoicesData,
      employeesData,
    ] = await Promise.all([
      safeSelect({
        admin,
        table: 'students',
        columns:
          'id, tenant_id, status, enrollment_date, class_id, program_id, student_level, gender, attendance_percentage, average_grade, outstanding_balance',
        fallbackColumns:
          'id, tenant_id, status, enrollment_date, class_id, program_id, student_level, attendance_percentage, average_grade, outstanding_balance',
      }),
      safeSelect({
        admin,
        table: 'student_enrollments',
        columns:
          'id, branch_id, tenant_id, student_id, status, class_id, course_id, book_id, program_id, level, previous_enrollment_id, next_enrollment_id, enrollment_date, created_at',
        fallbackColumns:
          'id, branch_id, tenant_id, student_id, status, class_id, course_id, book_id, program_id, previous_enrollment_id, next_enrollment_id, enrollment_date, created_at',
      }),
      safeSelect({
        admin,
        table: 'payments',
        columns: 'id, tenant_id, branch_id, status, amount, payment_date, created_at',
        fallbackColumns: 'id, tenant_id, status, amount, payment_date, created_at',
      }),
      safeSelect({ admin, table: 'teachers', columns: 'id, tenant_id' }),
      safeSelect({
        admin,
        table: 'classes',
        columns: 'id, tenant_id, name, active, status, book_id, shift, session, start_time, start_at',
        fallbackColumns: 'id, tenant_id, name, active, status, book_id',
      }),
      safeSelect({ admin, table: 'courses', columns: 'id, tenant_id, name' }),
      safeSelect({ admin, table: 'programs', columns: 'id, tenant_id, name' }),
      safeSelect({ admin, table: 'books', columns: 'id, tenant_id, title, name' }),
      safeSelect({ admin, table: 'users', columns: 'id, tenant_id, role' }),
      safeSelect({ admin, table: 'expenses', columns: 'id, tenant_id, amount, expense_date' }),
      safeSelect({
        admin,
        table: 'student_attendance',
        columns: 'id, tenant_id, student_id, class_id, date, status',
      }),
      safeSelect({
        admin,
        table: 'grades',
        columns: 'id, tenant_id, student_id, percentage, score, max_score',
      }),
      safeSelect({
        admin,
        table: 'invoices',
        columns: 'id, tenant_id, student_id, outstanding_amount, total_amount, amount, paid_amount',
      }),
      safeSelect({ admin, table: 'employees', columns: 'id, tenant_id' }),
    ]);

    const students = filterByScope(studentsData.rows, ['tenant_id']);
    const enrollmentsAll = filterByScope(enrollmentsData.rows, ['branch_id', 'tenant_id']);
    const paymentsAll = filterByScope(paymentsData.rows, ['branch_id', 'tenant_id']);
    const teachers = filterByScope(teachersData.rows, ['tenant_id']);
    const classes = filterByScope(classesData.rows, ['tenant_id']);
    const courses = filterByScope(coursesData.rows, ['tenant_id']);
    const programs = filterByScope(programsData.rows, ['tenant_id']);
    const books = filterByScope(booksData.rows, ['tenant_id']);
    const users = filterByScope(usersData.rows, ['tenant_id']);
    const expenses = filterByScope(expensesData.rows, ['tenant_id']);
    const attendance = filterByScope(attendanceData.rows, ['tenant_id']);
    const grades = filterByScope(gradesData.rows, ['tenant_id']);
    const invoices = filterByScope(invoicesData.rows, ['tenant_id']);
    const employees = filterByScope(employeesData.rows, ['tenant_id']);

    const inDateRange = (value: unknown) => {
      const date = toIsoDate(value);
      return Boolean(date && date >= from && date <= to);
    };

    const studentsFiltered = students.filter((row) => {
      if (studentStatusFilter && statusOf(row) !== studentStatusFilter) return false;
      if (genderFilter) {
        const gender = String(row.gender ?? '').toLowerCase();
        if (gender !== genderFilter) return false;
      }
      if (programIdFilter && String(row.program_id ?? '') !== programIdFilter) return false;
      if (classIdFilter && String(row.class_id ?? '') !== classIdFilter) return false;
      return true;
    });
    const filteredStudentIds = new Set(
      studentsFiltered.map((row) => (typeof row.id === 'string' ? row.id : '')).filter(Boolean)
    );
    const enrollmentsFiltered = enrollmentsAll.filter((row) => {
      if (classIdFilter && String(row.class_id ?? '') !== classIdFilter) return false;
      if (courseIdFilter && String(row.course_id ?? '') !== courseIdFilter) return false;
      if (programIdFilter && String(row.program_id ?? '') !== programIdFilter) return false;
      if (bookIdFilter && String(row.book_id ?? '') !== bookIdFilter) return false;
      if (studentStatusFilter || genderFilter) {
        if (typeof row.student_id !== 'string') return false;
        return filteredStudentIds.has(row.student_id);
      }
      return true;
    });

    const studentsInScope = studentsFiltered;
    const enrollments = enrollmentsFiltered.filter((row) => inDateRange(row.enrollment_date ?? row.created_at));
    const payments = paymentsAll.filter((row) => inDateRange(row.payment_date ?? row.created_at));
    const newStudents = studentsInScope.filter((row) => inDateRange(row.enrollment_date));
    const attendanceRows = attendance.filter((row) => inDateRange(row.date));

    const studentsByStatus = new Map<string, number>();
    for (const status of STUDENT_STATUSES) studentsByStatus.set(status, 0);
    for (const row of studentsInScope) {
      const key = statusOf(row);
      if (!studentsByStatus.has(key)) continue;
      studentsByStatus.set(key, (studentsByStatus.get(key) ?? 0) + 1);
    }

    const activeStudents = studentsByStatus.get('active') ?? 0;
    const classCompletedStatuses = new Set(['completed', 'ended', 'graduated']);
    const totalClasses = classes.length;
    const activeClasses = classes.filter((row) => {
      if (typeof row.active === 'boolean') return row.active;
      const status = statusOf(row);
      return !status || (status !== 'inactive' && !classCompletedStatuses.has(status));
    }).length;
    const completedClasses = classes.filter((row) => classCompletedStatuses.has(statusOf(row))).length;

    const completedRevenue = payments
      .filter((row) => statusOf(row) === 'completed')
      .reduce((sum, row) => sum + toNum(row.amount), 0);

    let outstandingFees = studentsInScope.reduce((sum, row) => sum + Math.max(0, toNum(row.outstanding_balance)), 0);
    if (invoicesData.available) {
      outstandingFees = invoices.reduce((sum, row) => {
        const explicit = row.outstanding_amount;
        if (explicit != null) return sum + Math.max(0, toNum(explicit));
        const total = toNum(row.total_amount ?? row.amount);
        const paid = toNum(row.paid_amount);
        return sum + Math.max(0, total - paid);
      }, 0);
    }

    const totalExpenses = expensesData.available
      ? expenses
          .filter((row) => inDateRange(row.expense_date))
          .reduce((sum, row) => sum + toNum(row.amount), 0)
      : null;

    const courseNameById = new Map(
      courses.map((row) => [String(row.id), String(row.name ?? `Course ${String(row.id).slice(0, 6)}`)])
    );
    const classNameById = new Map(
      classes.map((row) => [String(row.id), String(row.name ?? `Class ${String(row.id).slice(0, 6)}`)])
    );
    const programNameById = new Map(
      programs.map((row) => [String(row.id), String(row.name ?? `Program ${String(row.id).slice(0, 6)}`)])
    );
    const bookNameById = new Map(
      books.map((row) => [
        String(row.id),
        String(row.title ?? row.name ?? `Book ${String(row.id).slice(0, 6)}`),
      ])
    );
    const classBookById = new Map(
      classes
        .filter((row) => typeof row.book_id === 'string')
        .map((row) => [String(row.id), String(row.book_id)])
    );

    const enrollmentByStudent = new Map<string, JsonRow[]>();
    for (const row of enrollmentsFiltered) {
      if (typeof row.student_id !== 'string') continue;
      const bucket = enrollmentByStudent.get(row.student_id) ?? [];
      bucket.push(row);
      enrollmentByStudent.set(row.student_id, bucket);
    }

    const courseClassAgg = new Map<string, { students: number; classIds: Set<string> }>();
    const classAgg = new Map<string, number>();
    for (const row of enrollments) {
      const courseId = typeof row.course_id === 'string' ? row.course_id : null;
      const classId = typeof row.class_id === 'string' ? row.class_id : null;
      if (courseId) {
        const bucket = courseClassAgg.get(courseId) ?? { students: 0, classIds: new Set<string>() };
        bucket.students += 1;
        if (classId) bucket.classIds.add(classId);
        courseClassAgg.set(courseId, bucket);
      }
      if (classId) classAgg.set(classId, (classAgg.get(classId) ?? 0) + 1);
    }

    const studentsPerProgramCounter = new Map<string, number>();
    const studentsPerLevelCounter = new Map<string, number>();
    for (const row of studentsInScope) {
      const programId = typeof row.program_id === 'string' ? row.program_id : null;
      const level = typeof row.student_level === 'string' && row.student_level.trim() ? row.student_level : null;
      const key = level || (programId ? programNameById.get(programId) ?? 'Program' : 'Unassigned');
      studentsPerProgramCounter.set(key, (studentsPerProgramCounter.get(key) ?? 0) + 1);

      let levelLabel = level;
      if (!level && typeof row.id === 'string') {
        const fromEnrollment = (enrollmentByStudent.get(row.id) ?? []).find(
          (enrollment) => typeof enrollment.level === 'string' && enrollment.level.trim()
        );
        if (typeof fromEnrollment?.level === 'string' && fromEnrollment.level.trim()) {
          levelLabel = fromEnrollment.level;
        }
      }
      studentsPerLevelCounter.set(levelLabel ?? 'Unassigned', (studentsPerLevelCounter.get(levelLabel ?? 'Unassigned') ?? 0) + 1);
    }

    let avgAttendance = avg(
      studentsInScope
        .map((row) => toNum(row.attendance_percentage))
        .filter((value) => Number.isFinite(value) && value > 0)
    );
    if (avgAttendance == null && attendanceData.available) {
      const present = attendanceRows.filter((row) => {
        const status = statusOf(row);
        return status === 'present' || status === 'late';
      }).length;
      avgAttendance = attendanceRows.length ? Math.round((present / attendanceRows.length) * 1000) / 10 : null;
    }

    let avgGrades = avg(
      studentsInScope
        .map((row) => toNum(row.average_grade))
        .filter((value) => Number.isFinite(value) && value > 0)
    );
    if (avgGrades == null && gradesData.available) {
      const gradePercentages = grades.map((row) => {
        const explicit = row.percentage;
        if (explicit != null) return toNum(explicit);
        const max = toNum(row.max_score);
        return max > 0 ? (toNum(row.score) / max) * 100 : 0;
      });
      avgGrades = avg(gradePercentages.filter((value) => value > 0));
    }

    const byBook = new Map<string, { active: number; completed: number; dropped: number; total: number; classesUsing: Set<string> }>();
    for (const row of enrollments) {
      const explicitBook = typeof row.book_id === 'string' ? row.book_id : null;
      const classBook = typeof row.class_id === 'string' ? classBookById.get(row.class_id) ?? null : null;
      const bookId = explicitBook || classBook;
      if (!bookId) continue;
      const status = statusOf(row);
      const bucket = byBook.get(bookId) ?? { active: 0, completed: 0, dropped: 0, total: 0, classesUsing: new Set<string>() };
      bucket.total += 1;
      if (typeof row.class_id === 'string') bucket.classesUsing.add(row.class_id);
      if (status === 'completed') bucket.completed += 1;
      else if (status === 'dropped') bucket.dropped += 1;
      else bucket.active += 1;
      byBook.set(bookId, bucket);
    }
    for (const row of classes) {
      if (typeof row.book_id !== 'string') continue;
      const bucket = byBook.get(row.book_id) ?? { active: 0, completed: 0, dropped: 0, total: 0, classesUsing: new Set<string>() };
      if (typeof row.id === 'string') bucket.classesUsing.add(row.id);
      byBook.set(row.book_id, bucket);
    }

    const monthBuckets = monthRange(from, to).map((month) => ({ month, enrollments: 0 }));
    const monthIndex = new Map(monthBuckets.map((row, index) => [row.month, index]));
    for (const row of enrollments) {
      const month = toIsoDate(row.enrollment_date ?? row.created_at).slice(0, 7);
      const idx = monthIndex.get(month);
      if (idx != null) monthBuckets[idx].enrollments += 1;
    }

    const branchRevenue = new Map<string, number>();
    const branchEnrollments = new Map<string, number>();
    const branchExpenses = new Map<string, number>();
    for (const row of payments) {
      const branchId = typeof row.branch_id === 'string' ? row.branch_id : typeof row.tenant_id === 'string' ? row.tenant_id : '';
      if (!branchId || !scopeSet.has(branchId)) continue;
      if (statusOf(row) === 'completed') {
        branchRevenue.set(branchId, (branchRevenue.get(branchId) ?? 0) + toNum(row.amount));
      }
    }
    for (const row of enrollments) {
      const branchId = typeof row.branch_id === 'string' ? row.branch_id : typeof row.tenant_id === 'string' ? row.tenant_id : '';
      if (!branchId || !scopeSet.has(branchId)) continue;
      branchEnrollments.set(branchId, (branchEnrollments.get(branchId) ?? 0) + 1);
    }
    for (const row of expenses) {
      if (!inDateRange(row.expense_date)) continue;
      const branchId = typeof row.tenant_id === 'string' ? row.tenant_id : '';
      if (!branchId || !scopeSet.has(branchId)) continue;
      branchExpenses.set(branchId, (branchExpenses.get(branchId) ?? 0) + toNum(row.amount));
    }

    const scheduleDistribution = { morning: 0, afternoon: 0, evening: 0, night: 0 };
    let scheduleSignals = 0;
    for (const row of classes) {
      const shiftValue = String(row.shift ?? row.session ?? '').toLowerCase();
      const rawTime = String(row.start_time ?? row.start_at ?? '').trim();
      if (shiftValue.includes('morning')) {
        scheduleDistribution.morning += 1;
        scheduleSignals += 1;
        continue;
      }
      if (shiftValue.includes('afternoon')) {
        scheduleDistribution.afternoon += 1;
        scheduleSignals += 1;
        continue;
      }
      if (shiftValue.includes('night')) {
        scheduleDistribution.night += 1;
        scheduleSignals += 1;
        continue;
      }
      if (shiftValue.includes('evening')) {
        scheduleDistribution.evening += 1;
        scheduleSignals += 1;
        continue;
      }
      if (rawTime) {
        const hour = Number(rawTime.slice(0, 2));
        if (Number.isFinite(hour)) {
          scheduleSignals += 1;
          if (hour < 12) scheduleDistribution.morning += 1;
          else if (hour < 17) scheduleDistribution.afternoon += 1;
          else if (hour < 20) scheduleDistribution.evening += 1;
          else scheduleDistribution.night += 1;
        }
      }
    }

    const currentMonth = monthBuckets[monthBuckets.length - 1]?.enrollments ?? 0;
    const previousMonth = monthBuckets[monthBuckets.length - 2]?.enrollments ?? 0;
    const completedEnrollments = enrollments.filter((row) => statusOf(row) === 'completed').length;

    // KPI formulas:
    // - retentionRate = activeStudents / totalStudents * 100
    // - completionRate = completedEnrollments / totalEnrollments * 100
    // - dropoutRate = droppedStudents / totalStudents * 100
    // - enrollmentGrowthRate = (currentMonth - previousMonth) / previousMonth * 100
    // - classUtilizationRate = activeClasses / totalClasses * 100
    // - revenuePerStudent = completedRevenue / totalStudents
    const totalStudents = studentsInScope.length;
    const totalEnrollments = enrollments.length;
    const droppedStudents = studentsByStatus.get('dropped') ?? 0;
    const studentsWithClass = studentsInScope.filter((row) => typeof row.class_id === 'string').length;
    const distinctClassIds = new Set(
      studentsInScope.map((row) => (typeof row.class_id === 'string' ? row.class_id : '')).filter(Boolean)
    );
    const averageClassSize =
      distinctClassIds.size > 0 ? Math.round((studentsWithClass / distinctClassIds.size) * 10) / 10 : null;
    const bookRetentionRate = completionRetentionRate(
      enrollments.map((row) => ({
        id: typeof row.id === 'string' ? row.id : undefined,
        status: typeof row.status === 'string' ? row.status : null,
        next_enrollment_id:
          typeof row.next_enrollment_id === 'string' ? row.next_enrollment_id : null,
        previous_enrollment_id:
          typeof row.previous_enrollment_id === 'string' ? row.previous_enrollment_id : null,
      }))
    );

    const byDayCounter = new Map<string, number>([
      ['Mon', 0],
      ['Tue', 0],
      ['Wed', 0],
      ['Thu', 0],
      ['Fri', 0],
      ['Sat', 0],
      ['Sun', 0],
    ]);
    const bySeasonCounter = new Map<string, number>([
      ['Winter', 0],
      ['Spring', 0],
      ['Summer', 0],
      ['Autumn', 0],
    ]);
    for (const row of enrollments) {
      const iso = toIsoDate(row.enrollment_date ?? row.created_at);
      if (!iso) continue;
      const date = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(date.getTime())) continue;
      const weekday = getWeekdayLabel(date);
      if (byDayCounter.has(weekday)) {
        byDayCounter.set(weekday, (byDayCounter.get(weekday) ?? 0) + 1);
      }
      const season = getSeason(date.getMonth() + 1);
      bySeasonCounter.set(season, (bySeasonCounter.get(season) ?? 0) + 1);
    }

    const byCourseCounter = new Map<string, number>();
    const byProgramCounter = new Map<string, number>();
    const byBookCounter = new Map<string, number>();
    for (const row of enrollments) {
      if (typeof row.course_id === 'string') {
        byCourseCounter.set(row.course_id, (byCourseCounter.get(row.course_id) ?? 0) + 1);
      }
      if (typeof row.program_id === 'string') {
        byProgramCounter.set(row.program_id, (byProgramCounter.get(row.program_id) ?? 0) + 1);
      }
      const bookId =
        typeof row.book_id === 'string'
          ? row.book_id
          : typeof row.class_id === 'string'
            ? classBookById.get(row.class_id)
            : null;
      if (bookId) {
        byBookCounter.set(bookId, (byBookCounter.get(bookId) ?? 0) + 1);
      }
    }

    const toTopList = (
      map: Map<string, number>,
      labelById: Map<string, string>,
      idKey: 'courseId' | 'programId' | 'bookId'
    ) =>
      [...map.entries()]
        .map(([id, count]) => ({
          [idKey]: id,
          name: labelById.get(id) ?? id,
          count,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12);

    const comparison =
      requestedBranchId == null
        ? scopedBranchIds.map((id) => {
            const branchStudents = studentsInScope.filter((row) => String(row.tenant_id ?? '') === id);
            const branchClasses = classes.filter((row) => String(row.tenant_id ?? '') === id);
            const branchActiveClasses = branchClasses.filter((row) => {
              if (typeof row.active === 'boolean') return row.active;
              const status = statusOf(row);
              return !status || (status !== 'inactive' && !classCompletedStatuses.has(status));
            }).length;
            const branchEnrollmentsCount = branchEnrollments.get(id) ?? 0;
            const branchRevenueValue = branchRevenue.get(id) ?? 0;
            const branchExpensesValue = branchExpenses.get(id) ?? 0;
            const branchDropped = branchStudents.filter((row) => statusOf(row) === 'dropped').length;
            const branchGraduated = branchStudents.filter((row) => statusOf(row) === 'graduated').length;
            const branchActiveStudents = branchStudents.filter((row) => statusOf(row) === 'active').length;
            return {
              branchId: id,
              branchName: String(visibleBranches.find((row) => row.id === id)?.name ?? `Branch ${id.slice(0, 6)}`),
              students: branchStudents.length,
              revenue: branchRevenueValue,
              expenses: branchExpensesValue,
              enrollments: branchEnrollmentsCount,
              graduated: branchGraduated,
              dropped: branchDropped,
              retentionRate:
                branchStudents.length > 0
                  ? Math.round((branchActiveStudents / branchStudents.length) * 1000) / 10
                  : null,
              utilization:
                branchClasses.length > 0
                  ? Math.round((branchActiveClasses / branchClasses.length) * 1000) / 10
                  : null,
            };
          })
        : [];

    const staffCount = employeesData.available
      ? employees.length
      : users.filter((row) => {
          const role = String(row.role ?? '').toLowerCase();
          return role && !NON_STAFF_ROLES.has(role);
        }).length;

    const response = {
      filters: {
        from,
        to,
        branch_id: requestedBranchId ?? null,
        business_id: businessIdParam ?? (tenantType === 'central' ? tenantId : currentTenant?.parent_tenant_id ?? null),
        course_id: courseIdFilter ?? null,
        program_id: programIdFilter ?? null,
        book_id: bookIdFilter ?? null,
        class_id: classIdFilter ?? null,
        status: studentStatusFilter || null,
        gender: genderFilter || null,
      },
      branches: visibleBranches.map((row) => ({
        id: String(row.id),
        name: String(row.name ?? 'Unnamed branch'),
        parent_tenant_id: typeof row.parent_tenant_id === 'string' ? row.parent_tenant_id : null,
      })),
      general: {
        totalStudents,
        activeStudents,
        inactiveStudents: studentsByStatus.get('inactive') ?? 0,
        newStudents: newStudents.length,
        graduatedStudents: studentsByStatus.get('graduated') ?? 0,
        droppedStudents,
        suspendedStudents: studentsByStatus.get('suspended') ?? 0,
        transferredStudents: studentsByStatus.get('transferred') ?? 0,
        teachers: teachers.length,
        employees: staffCount,
        classes: { total: totalClasses, active: activeClasses, completed: completedClasses },
        courses: new Set(enrollments.map((row) => String(row.course_id ?? '')).filter(Boolean)).size || courses.length,
        revenue: completedRevenue,
        outstandingFees,
        expenses: totalExpenses,
        profitLoss: totalExpenses == null ? null : completedRevenue - totalExpenses,
      },
      academic: {
        classesPerCourse: [...courseClassAgg.entries()]
          .map(([courseId, bucket]) => ({
            courseId,
            courseName: courseNameById.get(courseId) ?? `Course ${courseId.slice(0, 6)}`,
            classes: bucket.classIds.size,
            students: bucket.students,
          }))
          .sort((a, b) => b.students - a.students),
        studentsPerClass: [...classAgg.entries()]
          .map(([classId, studentsCount]) => ({
            classId,
            className: classNameById.get(classId) ?? `Class ${classId.slice(0, 6)}`,
            students: studentsCount,
          }))
          .sort((a, b) => b.students - a.students)
          .slice(0, 12),
        studentsPerProgram: [...studentsPerProgramCounter.entries()]
          .map(([name, studentsCount]) => ({ name, students: studentsCount }))
          .sort((a, b) => b.students - a.students),
        studentsPerLevel: [...studentsPerLevelCounter.entries()]
          .map(([name, studentsCount]) => ({ name, students: studentsCount }))
          .sort((a, b) => b.students - a.students),
        droppedEnrollments: enrollments.filter((row) => {
          const status = statusOf(row);
          return status === 'dropped' || status === 'withdrawn';
        }).length,
        transferredStudents: studentsByStatus.get('transferred') ?? 0,
        avgAttendance,
        avgGrades,
      },
      books: {
        available: byBook.size > 0,
        byBook: [...byBook.entries()]
          .map(([bookId, bucket]) => ({
            bookId,
            bookName: bookNameById.get(bookId) ?? `Book ${bookId.slice(0, 6)}`,
            active: bucket.active,
            completed: bucket.completed,
            dropped: bucket.dropped,
            classesUsing: bucket.classesUsing.size,
            completionRate: bucket.total > 0 ? Math.round((bucket.completed / bucket.total) * 1000) / 10 : 0,
          }))
          .sort((a, b) => b.active + b.completed + b.dropped - (a.active + a.completed + a.dropped)),
      },
      enrollmentTrends: {
        byMonth: monthBuckets,
        byDay: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
          day,
          enrollments: byDayCounter.get(day) ?? 0,
        })),
        bySeason: ['Winter', 'Spring', 'Summer', 'Autumn'].map((season) => ({
          season,
          enrollments: bySeasonCounter.get(season) ?? 0,
        })),
        byCourse: toTopList(byCourseCounter, courseNameById, 'courseId'),
        byBook: toTopList(byBookCounter, bookNameById, 'bookId'),
        byProgram: toTopList(byProgramCounter, programNameById, 'programId'),
        byBranch:
          requestedBranchId == null
            ? scopedBranchIds
                .map((id) => {
                  const branch = visibleBranches.find((row) => row.id === id);
                  return {
                    branchId: id,
                    branchName: String(branch?.name ?? `Branch ${id.slice(0, 6)}`),
                    enrollments: branchEnrollments.get(id) ?? 0,
                    revenue: branchRevenue.get(id) ?? 0,
                    expenses: branchExpenses.get(id) ?? 0,
                  };
                })
                .sort((a, b) => b.enrollments - a.enrollments)
            : [],
      },
      comparison,
      schedule:
        scheduleSignals > 0
          ? {
              available: true,
              morning: scheduleDistribution.morning,
              afternoon: scheduleDistribution.afternoon,
              evening: scheduleDistribution.evening,
              night: scheduleDistribution.night,
            }
          : { available: false, morning: 0, afternoon: 0, evening: 0, night: 0 },
      kpis: {
        retentionRate: totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 1000) / 10 : null,
        completionRate:
          totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 1000) / 10 : null,
        dropoutRate: totalStudents > 0 ? Math.round((droppedStudents / totalStudents) * 1000) / 10 : null,
        enrollmentGrowthRate:
          previousMonth > 0 ? Math.round(((currentMonth - previousMonth) / previousMonth) * 1000) / 10 : null,
        classUtilizationRate:
          totalClasses > 0 ? Math.round((activeClasses / totalClasses) * 1000) / 10 : null,
        averageClassSize,
        averageStudentPerformance: avgGrades,
        bookRetentionRate,
        avgAttendance,
        revenuePerStudent: totalStudents > 0 ? Math.round((completedRevenue / totalStudents) * 100) / 100 : null,
      },
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load branch analytics');
  }
}
