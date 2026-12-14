import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { num, str } from '@/lib/portal-api';

type PaymentRow = { amount: number | null; base_amount: number | null; payment_date: string | null; status: string | null };
type ExpenseRow = { amount: number | null; base_amount: number | null; expense_date: string | null; category: string; status: string | null };
type InvoiceRow = {
  student_id: string | null;
  total_amount: number | null;
  amount: number | null;
  paid_amount: number | null;
  outstanding_amount: number | null;
  base_outstanding_amount: number | null;
  exchange_rate: number | null;
  status: string | null;
};
type StudentRow = { id: string; full_name: string | null; student_code: string | null };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const params = new URL(request.url).searchParams;
    const from = params.get('from');
    const to = params.get('to');
    const paymentMethod = params.get('paymentMethod');

    const [paymentsRes, expensesRes, invoicesRes, studentsRes, tenantRes] = await Promise.all([
      (() => {
        let query = admin.from('payments').select('amount, base_amount, payment_date, status, payment_method');
        if (tenantId) query = query.eq('tenant_id', tenantId);
        if (from) query = query.gte('payment_date', from);
        if (to) query = query.lte('payment_date', to);
        if (paymentMethod) query = query.eq('payment_method', paymentMethod);
        return query;
      })(),
      (() => {
        let query = admin.from('expenses').select('amount, base_amount, expense_date, category, status, payment_method');
        if (tenantId) query = query.eq('tenant_id', tenantId);
        if (from) query = query.gte('expense_date', from);
        if (to) query = query.lte('expense_date', to);
        if (paymentMethod) query = query.eq('payment_method', paymentMethod);
        return query;
      })(),
      (() => {
        let query = admin.from('invoices').select('student_id, total_amount, amount, paid_amount, outstanding_amount, base_outstanding_amount, exchange_rate, status');
        if (tenantId) query = query.eq('tenant_id', tenantId);
        return query;
      })(),
      (() => {
        let query = admin.from('students').select('id, full_name, student_code');
        if (tenantId) query = query.eq('tenant_id', tenantId);
        return query;
      })(),
      tenantId ? admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle() : Promise.resolve({ data: null, error: null }),
    ]);

    for (const result of [paymentsRes, expensesRes, invoicesRes, studentsRes]) {
      if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
    }
    const baseCurrencyCode = tenantRes.data?.base_currency_code ?? 'AFN';
    const payments = (paymentsRes.data ?? []) as PaymentRow[];
    const expenses = (expensesRes.data ?? []) as ExpenseRow[];
    const invoices = (invoicesRes.data ?? []) as InvoiceRow[];
    const studentById = new Map(((studentsRes.data ?? []) as StudentRow[]).map((row) => [row.id, row]));

    const completedPayments = payments.filter((row) => row.status === 'completed');
    const paidExpenses = expenses.filter((row) => row.status === 'paid');
    const collected = completedPayments.reduce((sum, row) => sum + num(row.base_amount ?? row.amount), 0);
    const totalExpenses = paidExpenses.reduce((sum, row) => sum + num(row.base_amount ?? row.amount), 0);
    const outstanding = invoices.reduce((sum, row) => {
      const value = row.base_outstanding_amount == null
        ? Math.max(0, (row.outstanding_amount == null
          ? num(row.total_amount ?? row.amount) - num(row.paid_amount)
          : num(row.outstanding_amount)) * num(row.exchange_rate || 1))
        : num(row.base_outstanding_amount);
      return sum + value;
    }, 0);

    const now = new Date();
    const monthly: { key: string; label: string; income: number; expenses: number }[] = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      monthly.push({ key: monthKey(date), label: MONTHS[date.getMonth()], income: 0, expenses: 0 });
    }
    const monthIndex = new Map(monthly.map((month, index) => [month.key, index]));
    for (const row of completedPayments) {
      const index = monthIndex.get(String(row.payment_date ?? '').slice(0, 7));
      if (index !== undefined) monthly[index].income += num(row.base_amount ?? row.amount);
    }
    for (const row of paidExpenses) {
      const index = monthIndex.get(String(row.expense_date ?? '').slice(0, 7));
      if (index !== undefined) monthly[index].expenses += num(row.base_amount ?? row.amount);
    }

    const categoryTotals = new Map<string, number>();
    for (const row of paidExpenses) {
      const key = row.category || 'Other';
      categoryTotals.set(key, (categoryTotals.get(key) ?? 0) + num(row.base_amount ?? row.amount));
    }

    const statusTotals = new Map<string, number>();
    for (const row of invoices) {
      const status = row.status ?? 'unknown';
      statusTotals.set(status, (statusTotals.get(status) ?? 0) + 1);
    }

    const outstandingByStudent = new Map<string, number>();
    for (const row of invoices) {
      if (!row.student_id) continue;
      const value = row.base_outstanding_amount == null
        ? Math.max(0, (row.outstanding_amount == null
          ? num(row.total_amount ?? row.amount) - num(row.paid_amount)
          : num(row.outstanding_amount)) * num(row.exchange_rate || 1))
        : num(row.base_outstanding_amount);
      if (value > 0) outstandingByStudent.set(row.student_id, (outstandingByStudent.get(row.student_id) ?? 0) + value);
    }

    const topOutstanding = [...outstandingByStudent.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([studentId, value]) => {
        const student = studentById.get(studentId);
        return { id: studentId, name: student?.full_name ?? 'Unnamed student', code: student?.student_code ?? null, outstanding: value };
      });

    return NextResponse.json({
      baseCurrencyCode,
      summary: {
        collected,
        expenses: totalExpenses,
        net: collected - totalExpenses,
        outstanding,
        collectionRate: collected + outstanding > 0 ? Math.round((collected / (collected + outstanding)) * 100) : 0,
        invoices: invoices.length,
        studentsWithDues: outstandingByStudent.size,
      },
      monthly,
      expenseCategories: [...categoryTotals.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
      invoiceStatus: [...statusTotals.entries()].map(([name, value]) => ({ name, value })),
      topOutstanding,
    });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load finance report');
  }
}
