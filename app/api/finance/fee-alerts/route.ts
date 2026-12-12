import { NextResponse } from 'next/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { notifyGuardiansForStudent } from '@/lib/guardian-notify';

/**
 * Scan overdue / due-soon invoices and notify linked guardians.
 * POST body optional: { dueWithinDays?: number, studentId?: string }
 */
export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const dueWithinDays = Math.max(0, Number(body.dueWithinDays ?? 3) || 3);
    const studentIdFilter = body.studentId ? String(body.studentId) : null;

    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const soon = new Date(today);
    soon.setDate(soon.getDate() + dueWithinDays);
    const soonStr = soon.toISOString().slice(0, 10);

    let query = admin
      .from('invoices')
      .select(
        'id, student_id, invoice_number, due_date, outstanding_amount, total_amount, amount, status, tenant_id'
      )
      .in('status', ['pending', 'partial', 'overdue', 'unpaid', 'issued'])
      .not('student_id', 'is', null)
      .limit(500);
    if (tenantId) query = query.eq('tenant_id', tenantId);
    if (studentIdFilter) query = query.eq('student_id', studentIdFilter);

    const { data, error } = await query;
    if (error) {
      if (/invoices|42P01|schema cache/i.test(error.message)) {
        return NextResponse.json({
          ok: true,
          notified: 0,
          skipped: 0,
          message: 'Invoices table unavailable',
        });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const invoices = (data ?? []) as Array<{
      id: string;
      student_id: string;
      invoice_number: string | null;
      due_date: string | null;
      outstanding_amount: number | null;
      total_amount: number | null;
      amount: number | null;
      status: string | null;
    }>;

    let notified = 0;
    let skipped = 0;
    const seenStudents = new Set<string>();

    for (const invoice of invoices) {
      const due = String(invoice.due_date || '').slice(0, 10);
      if (!due) {
        skipped += 1;
        continue;
      }
      const outstanding = Number(
        invoice.outstanding_amount ??
          Math.max(0, Number(invoice.total_amount ?? invoice.amount ?? 0))
      );
      if (outstanding <= 0) {
        skipped += 1;
        continue;
      }

      const isOverdue = due < todayStr;
      const isDueSoon = !isOverdue && due <= soonStr;
      if (!isOverdue && !isDueSoon) {
        skipped += 1;
        continue;
      }

      // One digest per student per run
      if (seenStudents.has(invoice.student_id)) {
        skipped += 1;
        continue;
      }
      seenStudents.add(invoice.student_id);

      const result = await notifyGuardiansForStudent({
        admin,
        studentId: invoice.student_id,
        channel: 'payment',
        priority: isOverdue ? 'high' : 'normal',
        title: isOverdue ? 'Fees overdue' : 'Fees due soon',
        message: isOverdue
          ? `Invoice ${invoice.invoice_number || invoice.id.slice(0, 8)} is overdue. Outstanding: ${outstanding}.`
          : `Invoice ${invoice.invoice_number || invoice.id.slice(0, 8)} is due on ${due}. Outstanding: ${outstanding}.`,
        actionUrl: '/guardian/finance',
        data: {
          invoice_id: invoice.id,
          due_date: due,
          outstanding,
          kind: isOverdue ? 'overdue' : 'due_soon',
        },
      });
      notified += result.notified;
    }

    return NextResponse.json({ ok: true, notified, skipped, students: seenStudents.size });
  } catch (error) {
    return dashboardError(error, 'Failed to send fee alerts');
  }
}
