import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

type Action = 'force_logout' | 'force_login';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createSupabaseAdminClient();
    const { data: actor, error: actorError } = await admin.from('users')
      .select('role, tenant_id').eq('id', user.id).maybeSingle();
    if (actorError) return NextResponse.json({ error: actorError.message }, { status: 500 });
    const platformAdmin = Boolean(actor && ['ceo', 'super_admin'].includes(actor.role));
    if (!actor || (!platformAdmin && actor.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({})) as { action?: Action; userId?: string; all?: boolean };
    if (!['force_logout', 'force_login'].includes(body.action ?? '')) {
      return NextResponse.json({ error: 'action must be force_logout or force_login' }, { status: 400 });
    }
    if (!body.all && !body.userId) {
      return NextResponse.json({ error: 'userId or all:true is required' }, { status: 400 });
    }
    if (body.all && !platformAdmin) {
      return NextResponse.json({ error: 'Only platform administrators can manage all users' }, { status: 403 });
    }
    if (!platformAdmin && body.userId) {
      const { data: target, error: targetError } = await admin.from('users')
        .select('tenant_id, role').eq('id', body.userId).maybeSingle();
      if (targetError) return NextResponse.json({ error: targetError.message }, { status: 500 });
      if (!target || !actor.tenant_id || target.tenant_id !== actor.tenant_id || ['ceo', 'super_admin'].includes(target.role)) {
        return NextResponse.json({ error: 'You can only manage users in your institute' }, { status: 403 });
      }
    }
    const values = body.action === 'force_logout'
      ? { force_logout_at: new Date().toISOString() }
      : { require_reauth: true, require_reauth_at: new Date().toISOString() };
    let targetIds: string[];
    if (body.all) {
      const { data: users, error: usersError } = await admin.from('users').select('id');
      if (usersError) return NextResponse.json({ error: usersError.message }, { status: 500 });
      targetIds = (users ?? []).map((item) => item.id);
    } else {
      targetIds = [body.userId!];
    }
    let query = admin.from('users').update(values);
    if (body.all) query = query.neq('id', '00000000-0000-0000-0000-000000000000');
    else query = query.eq('id', body.userId!);
    const { data, error } = await query.select('id');
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (body.action === 'force_logout') {
      await Promise.all(targetIds.map((id) => admin.auth.admin.signOut(id, 'global')));
    }
    return NextResponse.json({ action: body.action, affected: data?.length ?? 0 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Session control failed' }, { status: 500 });
  }
}
