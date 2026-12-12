import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';
import { buildExcelBuffer, buildSimplePdf, excelResponse, pdfResponse } from '@/lib/report-export';

type JsonRow = Record<string, unknown>;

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

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;

    const params = new URL(request.url).searchParams;
    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const from = parseDateInput(params.get('from'), defaultFrom);
    const to = parseDateInput(params.get('to'), now);
    const format = params.get('format');
    const statusFilter = (params.get('status') ?? '').toLowerCase();
    const classIdFilter = params.get('classId');
    const programIdFilter = params.get('programId');
    const branchIdParam = params.get('branch_id') ?? params.get('branchId');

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

    const [studentsData, enrollmentsData, paymentsData, expensesData] = await Promise.all([
      safeSelect({
        admin,
        table: 'students',
        columns: 'id, tenant_id, status, class_id, program_id',
      }),
      safeSelect({
        admin,
        table: 'student_enrollments',
        columns: 'id, branch_id, tenant_id, status, class_id, program_id, enrollment_date, created_at',
      }),
      safeSelect({
        admin,
        table: 'payments',
        columns: 'id, branch_id, tenant_id, status, amount, payment_date, created_at',
      }),
      safeSelect({ admin, table: 'expenses', columns: 'id, tenant_id, amount, expense_date' }),
    ]);

    const students = filterByScope(studentsData.rows, ['tenant_id']).filter((row) => {
      if (statusFilter && String(row.status ?? '').toLowerCase() !== statusFilter) return false;
      if (classIdFilter && String(row.class_id ?? '') !== classIdFilter) return false;
      if (programIdFilter && String(row.program_id ?? '') !== programIdFilter) return false;
      return true;
    });

    const enrollments = filterByScope(enrollmentsData.rows, ['branch_id', 'tenant_id']).filter((row) => {
      const date = toIsoDate(row.enrollment_date ?? row.created_at);
      if (!date || date < from || date > to) return false;
      if (classIdFilter && String(row.class_id ?? '') !== classIdFilter) return false;
      if (programIdFilter && String(row.program_id ?? '') !== programIdFilter) return false;
      return true;
    });

    const completedPayments = filterByScope(paymentsData.rows, ['branch_id', 'tenant_id']).filter((row) => {
      const date = toIsoDate(row.payment_date ?? row.created_at);
      return Boolean(date && date >= from && date <= to && String(row.status ?? '').toLowerCase() === 'completed');
    });
    const expenses = filterByScope(expensesData.rows, ['tenant_id']).filter((row) => {
      const date = toIsoDate(row.expense_date);
      return Boolean(date && date >= from && date <= to);
    });

    const rows = scopedBranchIds.map((branchId) => {
      const branchName = String(
        visibleBranches.find((branch) => branch.id === branchId)?.name ?? `Branch ${branchId.slice(0, 6)}`
      );
      const branchStudents = students.filter((row) => String(row.tenant_id ?? '') === branchId);
      const branchEnrollments = enrollments.filter((row) => {
        const currentBranch = typeof row.branch_id === 'string' ? row.branch_id : String(row.tenant_id ?? '');
        return currentBranch === branchId;
      });
      const branchRevenue = completedPayments
        .filter((row) => {
          const currentBranch = typeof row.branch_id === 'string' ? row.branch_id : String(row.tenant_id ?? '');
          return currentBranch === branchId;
        })
        .reduce((sum, row) => sum + toNum(row.amount), 0);
      const branchExpenses = expenses
        .filter((row) => String(row.tenant_id ?? '') === branchId)
        .reduce((sum, row) => sum + toNum(row.amount), 0);
      const graduated = branchStudents.filter((row) => String(row.status ?? '').toLowerCase() === 'graduated').length;
      const dropped = branchStudents.filter((row) => String(row.status ?? '').toLowerCase() === 'dropped').length;
      const active = branchStudents.filter((row) => String(row.status ?? '').toLowerCase() === 'active').length;

      return {
        branchId,
        branchName,
        students: branchStudents.length,
        enrollments: branchEnrollments.length,
        revenue: branchRevenue,
        expenses: branchExpenses,
        graduated,
        dropped,
        retentionRate:
          branchStudents.length > 0 ? Math.round((active / branchStudents.length) * 1000) / 10 : null,
      };
    });

    const summary = {
      branches: rows.length,
      students: rows.reduce((sum, row) => sum + row.students, 0),
      enrollments: rows.reduce((sum, row) => sum + row.enrollments, 0),
      revenue: rows.reduce((sum, row) => sum + row.revenue, 0),
      expenses: rows.reduce((sum, row) => sum + row.expenses, 0),
      graduated: rows.reduce((sum, row) => sum + row.graduated, 0),
      dropped: rows.reduce((sum, row) => sum + row.dropped, 0),
    };

    const byMonthMap = new Map<string, { month: string; enrollments: number; revenue: number }>();
    for (const row of enrollments) {
      const iso = toIsoDate(row.enrollment_date ?? row.created_at);
      if (!iso) continue;
      const date = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(date.getTime())) continue;
      const key = monthKey(date);
      const bucket = byMonthMap.get(key) ?? { month: key, enrollments: 0, revenue: 0 };
      bucket.enrollments += 1;
      byMonthMap.set(key, bucket);
    }
    for (const row of completedPayments) {
      const iso = toIsoDate(row.payment_date ?? row.created_at);
      if (!iso) continue;
      const date = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(date.getTime())) continue;
      const key = monthKey(date);
      const bucket = byMonthMap.get(key) ?? { month: key, enrollments: 0, revenue: 0 };
      bucket.revenue += toNum(row.amount);
      byMonthMap.set(key, bucket);
    }
    const byMonth = [...byMonthMap.values()].sort((a, b) => a.month.localeCompare(b.month));

    if (format === 'xlsx') {
      const workbook = await buildExcelBuffer([
        { name: 'Summary', rows: [summary] },
        { name: 'Branches', rows },
        { name: 'By Month', rows: byMonth },
      ]);
      return excelResponse(workbook, 'branch-report.xlsx');
    }

    if (format === 'pdf') {
      const lines = [
        `Branches: ${summary.branches}`,
        `Students: ${summary.students}`,
        `Enrollments: ${summary.enrollments}`,
        `Revenue: ${summary.revenue}`,
        `Expenses: ${summary.expenses}`,
        `Graduated: ${summary.graduated}`,
        `Dropped: ${summary.dropped}`,
        '',
        'Branches:',
        ...rows.map(
          (row) =>
            `${row.branchName} | students ${row.students} | enrollments ${row.enrollments} | revenue ${row.revenue} | expenses ${row.expenses} | retention ${row.retentionRate ?? '-'}%`
        ),
      ];
      return pdfResponse(buildSimplePdf('Branch Report', lines), 'branch-report.pdf');
    }

    return NextResponse.json({
      filters: { from, to, branch_id: requestedBranchId ?? null, status: statusFilter || null },
      summary,
      rows,
      byMonth,
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load branch report');
  }
}
