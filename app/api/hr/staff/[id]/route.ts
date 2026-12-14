import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { buildEmployeeValues, employeeKind, friendlyEmployeeError } from '@/lib/hr-employee';
import { compareDecimal8, DECIMAL_8_PATTERN, isPositiveDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { id } = await params;

    const kind = employeeKind(new URL(request.url).searchParams.get('kind'));
    if (!kind) {
      return NextResponse.json({ error: 'Choose employee type: staff or teacher' }, { status: 400 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

    const result = buildEmployeeValues(body, kind, false);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

    const values = { ...result.values };
    if ('employee_code' in values && !values.employee_code) delete values.employee_code;
    if ('salary' in body || 'salaryCurrencyCode' in body || 'salaryExchangeRate' in body) {
      let currentQuery = admin.from(kind).select('salary, salary_currency_code, salary_exchange_rate').eq('id', id);
      if (tenantId) currentQuery = currentQuery.eq('tenant_id', tenantId);
      const { data: current, error: currentError } = await currentQuery.maybeSingle();
      if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
      if (!current) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
      if (!tenantId) return NextResponse.json({ error: 'Select an organization before setting employee salary.' }, { status: 400 });
      const { data: tenant, error: tenantError } = await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle();
      if (tenantError || !tenant) return NextResponse.json({ error: 'Unable to load organization base currency.' }, { status: 503 });
      const baseCurrencyCode = tenant.base_currency_code || 'AFN';
      const salary = normalizeDecimal8(body.salary ?? current.salary ?? '0') ?? '';
      const currencyCode = String(body.salaryCurrencyCode ?? current.salary_currency_code ?? baseCurrencyCode).trim().toUpperCase();
      const rateText = normalizeDecimal8(body.salaryExchangeRate ?? current.salary_exchange_rate ?? '1') ?? '';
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
    if (Object.keys(values).length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }

    let query = admin.from(kind).update(values).eq('id', id);
    if (tenantId) query = query.eq('tenant_id', tenantId);
    const { data, error } = await query.select('id').maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: friendlyEmployeeError(error.message, error.code) },
        { status: 400 }
      );
    }
    if (!data) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to update employee');
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const { id } = await params;

    const kind = employeeKind(new URL(request.url).searchParams.get('kind'));
    if (!kind) {
      return NextResponse.json({ error: 'Choose employee type: staff or teacher' }, { status: 400 });
    }

    let query = admin.from(kind).delete().eq('id', id);
    if (tenantId) query = query.eq('tenant_id', tenantId);
    const { error } = await query;

    if (error) {
      if (error.code === '23503') {
        return NextResponse.json(
          {
            error:
              'This employee is linked to attendance, payroll, or leave records. Mark them inactive instead of deleting.',
          },
          { status: 400 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to delete employee');
  }
}
