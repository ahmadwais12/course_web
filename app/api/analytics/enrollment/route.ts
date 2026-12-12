import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';

type JsonRow = Record<string, unknown>;

function toIsoDate(value: unknown): string {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';
  return raw.slice(0, 10);
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function parseDateInput(value: string | null, fallback: Date): string {
  if (!value) return fallback.toISOString().slice(0, 10);
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return fallback.toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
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

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const params = new URL(request.url).searchParams;
    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const from = parseDateInput(params.get('from'), defaultFrom);
    const to = parseDateInput(params.get('to'), now);
    const branchIdParam = params.get('branch_id');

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

    const [enrollmentsData, coursesData, booksData, programsData] = await Promise.all([
      safeSelect({
        admin,
        table: 'student_enrollments',
        columns: 'id, branch_id, tenant_id, course_id, book_id, program_id, enrollment_date, created_at',
      }),
      safeSelect({ admin, table: 'courses', columns: 'id, tenant_id, name' }),
      safeSelect({ admin, table: 'books', columns: 'id, tenant_id, title, name' }),
      safeSelect({ admin, table: 'programs', columns: 'id, tenant_id, name' }),
    ]);

    const enrollments = filterByScope(enrollmentsData.rows, ['branch_id', 'tenant_id']).filter((row) => {
      const date = toIsoDate(row.enrollment_date ?? row.created_at);
      return Boolean(date && date >= from && date <= to);
    });
    const courses = filterByScope(coursesData.rows, ['tenant_id']);
    const books = filterByScope(booksData.rows, ['tenant_id']);
    const programs = filterByScope(programsData.rows, ['tenant_id']);

    const courseNameById = new Map(courses.map((row) => [String(row.id), String(row.name ?? row.id)]));
    const bookNameById = new Map(
      books.map((row) => [String(row.id), String(row.title ?? row.name ?? row.id)])
    );
    const programNameById = new Map(programs.map((row) => [String(row.id), String(row.name ?? row.id)]));

    const byMonthCounter = new Map<string, number>();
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
    const byYearCounter = new Map<string, number>();
    const byBranchCounter = new Map<string, number>();
    const byCourseCounter = new Map<string, number>();
    const byBookCounter = new Map<string, number>();
    const byProgramCounter = new Map<string, number>();

    for (const row of enrollments) {
      const iso = toIsoDate(row.enrollment_date ?? row.created_at);
      if (!iso) continue;
      const date = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(date.getTime())) continue;

      const month = monthKey(date);
      const year = String(date.getFullYear());
      const day = getWeekdayLabel(date);
      const season = getSeason(date.getMonth() + 1);
      const branchId =
        typeof row.branch_id === 'string'
          ? row.branch_id
          : typeof row.tenant_id === 'string'
            ? row.tenant_id
            : '';

      byMonthCounter.set(month, (byMonthCounter.get(month) ?? 0) + 1);
      byYearCounter.set(year, (byYearCounter.get(year) ?? 0) + 1);
      if (byDayCounter.has(day)) byDayCounter.set(day, (byDayCounter.get(day) ?? 0) + 1);
      bySeasonCounter.set(season, (bySeasonCounter.get(season) ?? 0) + 1);
      if (branchId && scopeSet.has(branchId)) {
        byBranchCounter.set(branchId, (byBranchCounter.get(branchId) ?? 0) + 1);
      }
      if (typeof row.course_id === 'string') {
        byCourseCounter.set(row.course_id, (byCourseCounter.get(row.course_id) ?? 0) + 1);
      }
      if (typeof row.book_id === 'string') {
        byBookCounter.set(row.book_id, (byBookCounter.get(row.book_id) ?? 0) + 1);
      }
      if (typeof row.program_id === 'string') {
        byProgramCounter.set(row.program_id, (byProgramCounter.get(row.program_id) ?? 0) + 1);
      }
    }

    const byMonth = [...byMonthCounter.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, enrollmentsCount]) => ({ month, enrollments: enrollmentsCount }));
    const byDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
      day,
      enrollments: byDayCounter.get(day) ?? 0,
    }));
    const bySeason = ['Winter', 'Spring', 'Summer', 'Autumn'].map((season) => ({
      season,
      enrollments: bySeasonCounter.get(season) ?? 0,
    }));
    const byYear = [...byYearCounter.entries()]
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([year, enrollmentsCount]) => ({ year, enrollments: enrollmentsCount }));
    const byBranch = [...byBranchCounter.entries()]
      .map(([branchId, enrollmentsCount]) => ({
        branchId,
        branchName: String(visibleBranches.find((branch) => branch.id === branchId)?.name ?? `Branch ${branchId.slice(0, 6)}`),
        enrollments: enrollmentsCount,
      }))
      .sort((a, b) => b.enrollments - a.enrollments);

    const toTop = (
      map: Map<string, number>,
      labelById: Map<string, string>,
      idKey: 'courseId' | 'bookId' | 'programId'
    ) =>
      [...map.entries()]
        .map(([id, count]) => ({
          [idKey]: id,
          name: labelById.get(id) ?? id,
          count,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12);

    const thisMonth = byMonth[byMonth.length - 1]?.enrollments ?? 0;
    const lastMonth = byMonth[byMonth.length - 2]?.enrollments ?? 0;
    const growth = {
      thisMonth,
      lastMonth,
      change: thisMonth - lastMonth,
      changeRate: lastMonth > 0 ? Math.round((((thisMonth - lastMonth) / lastMonth) * 100) * 10) / 10 : null,
    };
    const topMonth = byMonth.reduce<{ month: string; enrollments: number } | null>((top, item) => {
      if (!top || item.enrollments > top.enrollments) return item;
      return top;
    }, null);

    return NextResponse.json({
      filters: { from, to, branch_id: requestedBranchId ?? null },
      branches: visibleBranches.map((row) => ({
        id: String(row.id),
        name: String(row.name ?? 'Unnamed branch'),
        parent_tenant_id: typeof row.parent_tenant_id === 'string' ? row.parent_tenant_id : null,
      })),
      byMonth,
      byDay,
      bySeason,
      byYear,
      byBranch,
      byCourse: toTop(byCourseCounter, courseNameById, 'courseId'),
      byBook: toTop(byBookCounter, bookNameById, 'bookId'),
      byProgram: toTop(byProgramCounter, programNameById, 'programId'),
      growth,
      topMonth,
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load enrollment analytics');
  }
}
