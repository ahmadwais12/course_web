import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';
import { num, str } from '@/lib/portal-api';
import { compareDecimal8, DECIMAL_8_PATTERN, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import {
  buildEmployeeValues,
  employeeKind,
  employeeTable,
  friendlyEmployeeError,
  generatedEmployeeCode,
} from '@/lib/hr-employee';
import { resolveWritableTenantId } from '@/lib/tenant-scope';

type StaffRow = {
  id: string;
  profile_id: string | null;
  full_name: string | null;
  employee_code: string | null;
  email: string | null;
  phone: string | null;
  designation: string | null;
  department: string | null;
  salary: number | null;
  salary_currency_code: string | null;
  salary_exchange_rate: number | null;
  salary_base_amount: number | null;
  salary_base_currency_code: string | null;
  status: string | null;
  join_date: string | null;
  contract_type: string | null;
  photo_url: string | null;
};

type TeacherRow = {
  id: string;
  profile_id: string | null;
  full_name: string | null;
  employee_code: string | null;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  department_id: string | null;
  salary: number | null;
  salary_currency_code: string | null;
  salary_exchange_rate: number | null;
  salary_base_amount: number | null;
  salary_base_currency_code: string | null;
  status: string | null;
  join_date: string | null;
  contract_type: string | null;
  photo_url: string | null;
};

type DepartmentRow = { id: string; name: string | null; tenant_id: string | null };

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { applyTenantScope, visibleTenantIds } = await import('@/lib/tenant-scope');
    const tenantIds = await visibleTenantIds(admin, auth.session);

    const [staffRes, teacherRes, departmentRes, tenantRes] = await Promise.all([
      applyTenantScope(
        admin
          .from('staff')
          .select(
            'id, profile_id, full_name, employee_code, email, phone, designation, department, salary, status, join_date, contract_type, photo_url, salary_currency_code, salary_exchange_rate, salary_base_amount, salary_base_currency_code'
          )
          .order('join_date', { ascending: false }),
        tenantIds
      ),
      applyTenantScope(
        admin
          .from('teachers')
          .select(
            'id, profile_id, full_name, employee_code, email, phone, specialization, department_id, salary, salary_currency_code, salary_exchange_rate, salary_base_amount, salary_base_currency_code, status, join_date, contract_type, photo_url'
          )
          .order('join_date', { ascending: false }),
        tenantIds
      ),
      applyTenantScope(admin.from('departments').select('id, name, tenant_id').order('name'), tenantIds),
      tenantId ? admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle() : Promise.resolve({ data: null, error: null }),
    ]);

    if (staffRes.error) return NextResponse.json({ error: staffRes.error.message }, { status: 500 });
    if (tenantRes.error) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
    if (teacherRes.error) {
      return NextResponse.json({ error: teacherRes.error.message }, { status: 500 });
    }

    const baseCurrencyCode = tenantRes.data?.base_currency_code ?? 'AFN';
    const staffRows = (staffRes.data ?? []) as StaffRow[];
    const teacherRows = (teacherRes.data ?? []) as TeacherRow[];
    const profileIds = [
      ...new Set(
        [...staffRows, ...teacherRows]
          .map((row) => row.profile_id)
          .filter(Boolean) as string[]
      ),
    ];
    const avatarByUser = new Map<string, string>();
    if (profileIds.length) {
      const { data: profileRows } = await admin
        .from('users')
        .select('id, avatar_url')
        .in('id', profileIds);
      for (const profile of (profileRows ?? []) as { id: string; avatar_url: string | null }[]) {
        if (profile.avatar_url) avatarByUser.set(profile.id, profile.avatar_url);
      }
    }
    const photoFor = (row: StaffRow | TeacherRow) =>
      row.photo_url ??
      (row.profile_id ? avatarByUser.get(row.profile_id) ?? null : null);

    const departmentById = new Map(
      ((departmentRes.data ?? []) as DepartmentRow[]).map((row) => [row.id, str(row.name) ?? ''])
    );

    const rows = [
      ...((staffRes.data ?? []) as StaffRow[]).map((row) => ({
        id: `staff:${row.id}`,
        recordId: row.id,
        kind: 'staff' as const,
        name: str(row.full_name) ?? 'Unnamed employee',
        code: str(row.employee_code),
        role: str(row.designation) ?? 'Staff',
        designation: str(row.designation),
        department: str(row.department),
        departmentId: null as string | null,
        email: str(row.email),
        phone: str(row.phone),
        salary: num(row.salary),
        salaryCurrencyCode: row.salary_currency_code || 'AFN',
        salaryExchangeRate: num(row.salary_exchange_rate) || 1,
        salaryBaseAmount: num(row.salary_base_amount ?? row.salary),
        salaryBaseCurrencyCode: row.salary_base_currency_code || baseCurrencyCode,
        status: str(row.status) ?? 'active',
        joinDate: row.join_date,
        contractType: str(row.contract_type) ?? 'contract',
        specialization: null as string | null,
        photoUrl: photoFor(row),
      })),
      ...((teacherRes.data ?? []) as TeacherRow[]).map((row) => {
        const specialization = str(row.specialization);
        return {
          id: `teacher:${row.id}`,
          recordId: row.id,
          kind: 'teacher' as const,
          name: str(row.full_name) ?? 'Unnamed teacher',
          code: str(row.employee_code),
          role: specialization ? `Teacher — ${specialization}` : 'Teacher',
          designation: null as string | null,
          department: row.department_id ? departmentById.get(row.department_id) ?? null : null,
          departmentId: row.department_id,
          email: str(row.email),
          phone: str(row.phone),
          salary: num(row.salary),
          salaryCurrencyCode: row.salary_currency_code || 'AFN',
          salaryExchangeRate: num(row.salary_exchange_rate) || 1,
          salaryBaseAmount: num(row.salary_base_amount ?? row.salary),
          salaryBaseCurrencyCode: row.salary_base_currency_code || baseCurrencyCode,
          status: str(row.status) ?? 'active',
          joinDate: row.join_date,
          contractType: str(row.contract_type) ?? 'contract',
          specialization,
          photoUrl: photoFor(row),
        };
      }),
    ].sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({
      rows,
      baseCurrencyCode,
      summary: {
        total: rows.length,
        active: rows.filter((row) => row.status === 'active').length,
        teachers: rows.filter((row) => row.kind === 'teacher').length,
        staff: rows.filter((row) => row.kind === 'staff').length,
        monthlySalary: rows
          .filter((row) => row.status === 'active')
          .reduce((sum, row) => sum + row.salaryBaseAmount, 0),
        baseCurrencyCode,
      },
      departments: ((departmentRes.data ?? []) as DepartmentRow[]).map((row) => ({
        id: row.id,
        name: str(row.name) ?? 'Unnamed department',
        tenantId: row.tenant_id,
      })),
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load staff directory');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin } = auth.session;

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

    const kind = employeeKind(body.kind);
    if (!kind) {
      return NextResponse.json({ error: 'Choose employee type: staff or teacher' }, { status: 400 });
    }

    if (!auth.session.isPlatformUser) {
      const permission = await loadUserAbilities(admin, auth.session.userId);
      if (permission.error) {
        return NextResponse.json({ error: 'Unable to verify employee permissions' }, { status: 503 });
      }
      const needed = kind === 'teacher' ? 'teachers.create' : 'staff.create';
      if (!permission.abilities.includes(needed) && !permission.abilities.includes('staff.create')) {
        return NextResponse.json({ error: 'Employee creation permission required' }, { status: 403 });
      }
    }

    const writable = await resolveWritableTenantId(
      admin,
      auth.session,
      body.tenantId ? String(body.tenantId) : body.tenant_id ? String(body.tenant_id) : null
    );
    if ('error' in writable) {
      return NextResponse.json({ error: writable.error }, { status: writable.status });
    }
    const tenantId = writable.tenantId;

    const result = buildEmployeeValues(body, kind, true);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

    const values = { ...result.values };
    if (!values.employee_code) values.employee_code = generatedEmployeeCode(kind);
    if ('salary' in body || 'salaryCurrencyCode' in body || 'salaryExchangeRate' in body) {
      if (!tenantId) return NextResponse.json({ error: 'Select an organization before setting employee salary.' }, { status: 400 });
      const { data: tenant, error: tenantError } = await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
      if (tenantError || !tenant) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
      const baseCurrencyCode = tenant.base_currency_code || 'AFN';
      const salary = normalizeDecimal8(body.salary ?? '0') ?? '';
      const currencyCode = String(body.salaryCurrencyCode ?? baseCurrencyCode).trim().toUpperCase();
      const rateText = normalizeDecimal8(body.salaryExchangeRate ?? '1') ?? '';
      if (!DECIMAL_8_PATTERN.test(salary) || !DECIMAL_8_PATTERN.test(rateText) || !/^[A-Z]{3}$/.test(currencyCode) || !isPositiveDecimal8(rateText)) {
        return NextResponse.json({ error: 'Enter a valid salary, currency, and positive exchange rate with up to 8 decimals.' }, { status: 400 });
      }
      if (currencyCode === baseCurrencyCode && compareDecimal8(rateText, '1') !== 0) return NextResponse.json({ error: 'Exchange rate must be 1 for the organization base currency.' }, { status: 400 });
      if (currencyCode !== baseCurrencyCode && compareDecimal8(rateText, '1') === 0) return NextResponse.json({ error: `Enter the ${currencyCode} to ${baseCurrencyCode} exchange rate.` }, { status: 400 });
      values.salary_currency_code = currencyCode;
      values.salary_exchange_rate = currencyCode === baseCurrencyCode ? '1' : rateText;
      values.salary_base_amount = multiplyDecimal8(salary, currencyCode === baseCurrencyCode ? '1' : rateText);
      values.salary_base_currency_code = baseCurrencyCode;
    }
    if (tenantId) values.tenant_id = tenantId;

    const { data, error } = await admin.from(employeeTable(kind)).insert(values).select('id').single();
    if (error) {
      return NextResponse.json(
        { error: friendlyEmployeeError(error.message, error.code) },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, id: (data as { id: string }).id }, { status: 201 });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to create employee');
  }
}
