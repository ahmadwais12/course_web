import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';
import { recordLoginEvent } from '@/lib/login-history';
import { requestMeta } from '@/lib/system-access';

function normalizeRole(role?: string | null) {
  if (!role) return 'student';
  const key = String(role).trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (key === 'superadmin' || key === 'super_admin') return 'super_admin';
  if (key === 'ceo') return 'ceo';
  return key;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const role = normalizeRole(user.user_metadata?.role);
    const fullName =
      user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';

    const { data: existing, error: selectError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (selectError) {
      return NextResponse.json({ error: selectError.message }, { status: 500 });
    }

    let profile = existing;

    if (!profile) {
      const { data: created, error: insertError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          email: user.email,
          full_name: fullName,
          role,
          is_active: true,
        })
        .select('*')
        .single();

      if (insertError) {
        // Profile may already exist via trigger; fall back to auth metadata
        return NextResponse.json({
          id: user.id,
          supabaseId: user.id,
          email: user.email,
          name: fullName,
          role,
          phone: null,
          avatarUrl: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? null,
        });
      }
      profile = created;
    }

    // This endpoint is called only after a successful password sign-in. Clearing
    // the flag here makes a fresh credential check the only way back in.
    const admin = createSupabaseAdminClient();
    const { data: control, error: controlError } = await admin.from('users')
      .select('require_reauth, require_reauth_at').eq('id', user.id).maybeSingle();
    if (controlError && !/require_reauth/i.test(controlError.message)) {
      return NextResponse.json({ error: controlError.message }, { status: 500 });
    }
    const reauthenticated = Boolean(control?.require_reauth && control.require_reauth_at && user.last_sign_in_at &&
      Date.parse(user.last_sign_in_at) >= Date.parse(control.require_reauth_at));
    const { error: reauthError } = reauthenticated
      ? await admin.from('users').update({ require_reauth: false, require_reauth_at: null }).eq('id', user.id)
      : { error: null };
    if (reauthError && !/require_reauth/i.test(reauthError.message)) {
      return NextResponse.json({ error: reauthError.message }, { status: 500 });
    }

    // Record successful sign-in when the client asks for it (login form / fresh session).
    const body = await request.json().catch(() => ({}));
    const recordLogin = body?.record_login === true || body?.record_login === '1';
    if (recordLogin) {
      const meta = requestMeta(request);
      await recordLoginEvent({
        admin,
        eventType: 'login',
        userId: user.id,
        tenantId: (profile as { tenant_id?: string | null }).tenant_id ?? null,
        email: profile.email ?? user.email ?? null,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        details: { source: 'auth_sync' },
      });
    }

    return NextResponse.json({
      id: profile.id,
      supabaseId: profile.id,
      email: profile.email ?? user.email,
      name: profile.full_name ?? fullName,
      role: normalizeRole(profile.role ?? role),
      phone: (profile as { phone?: string | null }).phone ?? null,
      avatarUrl:
        (profile as { avatar_url?: string | null }).avatar_url ??
        user.user_metadata?.avatar_url ??
        user.user_metadata?.picture ??
        null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Sync failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
