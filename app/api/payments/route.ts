import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireDashboardUser, dashboardError } from '@/lib/dashboard-api';
import { notifyGuardiansForStudent } from '@/lib/guardian-notify';

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId, isPlatformUser } = auth.session;
    let query = admin
      .from('payments')
      .select('id, payment_number, amount, payment_method, payment_date, payment_type, status, student_id, tenant_id')
      .order('payment_date', { ascending: false })
      .limit(100);
    if (!isPlatformUser && tenantId) query = query.eq('tenant_id', tenantId);
    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data ?? []);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch payments';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Record a student payment and notify linked guardians (payment received). */
export async function POST(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { admin, tenantId } = auth.session;
    const body = await request.json();

    const studentId = String(body.student_id ?? body.studentId ?? '').trim();
    const amount = Number(body.amount);
    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'A positive amount is required' }, { status: 400 });
    }

    const paymentDate =
      String(body.payment_date ?? body.paymentDate ?? new Date().toISOString().slice(0, 10)).slice(
        0,
        10
      );
    const paymentNumber =
      String(body.payment_number ?? '').trim() ||
      `PAY-${Date.now().toString().slice(-8)}`;

    const payload: Record<string, unknown> = {
      tenant_id: tenantId,
      student_id: studentId,
      payment_number: paymentNumber,
      amount,
      payment_method: body.payment_method || body.paymentMethod || 'cash',
      payment_type: body.payment_type || body.paymentType || 'fee',
      payment_date: paymentDate,
      status: body.status || 'completed',
      reference_number: body.reference_number || body.referenceNumber || null,
      notes: body.notes || null,
    };

    const { data, error } = await admin.from('payments').insert(payload).select('id, amount').single();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Best-effort: bump student paid_amount if column exists
    const { data: student } = await admin
      .from('students')
      .select('id, full_name, paid_amount')
      .eq('id', studentId)
      .maybeSingle();
    if (student) {
      const paid = Number((student as { paid_amount?: number | null }).paid_amount ?? 0) + amount;
      await admin.from('students').update({ paid_amount: paid }).eq('id', studentId);
    }

    try {
      const name = (student as { full_name?: string | null } | null)?.full_name || 'Student';
      await notifyGuardiansForStudent({
        admin,
        studentId,
        channel: 'payment',
        title: 'Payment received',
        message: `A payment of ${amount} was recorded for ${name} (${paymentNumber}).`,
        actionUrl: '/guardian/finance',
        data: { payment_id: data.id, amount, payment_number: paymentNumber },
      });
    } catch {
      /* never block payment */
    }

    return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
  } catch (error) {
    return dashboardError(error, 'Failed to record payment');
  }
}
