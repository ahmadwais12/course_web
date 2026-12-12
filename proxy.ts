import { NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { forceLoginUrl, getSessionControlState } from '@/lib/session-control';

function clearAuthCookies(response: NextResponse, request: NextRequest) {
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith('sb-') && cookie.name.includes('-auth-token')) {
      response.cookies.set(cookie.name, '', { expires: new Date(0), path: '/' });
    }
  }
}

export async function proxy(request: NextRequest) {
  const { response, user, accessToken } = await updateSession(request);
  if (!user) return response;

  try {
    const admin = createSupabaseAdminClient();
    const { data: profile, error } = await admin
      .from('users')
      .select('force_logout_at, require_reauth, require_reauth_at, is_active, tenant_id')
      .eq('id', user.id)
      .maybeSingle();
    // A schema rollout can precede migration deployment; do not lock out all users
    // on a missing column, but fail closed for other database errors.
    if (error && !/force_logout_at|require_reauth/i.test(error.message)) {
      if (request.nextUrl.pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Session validation unavailable' }, { status: 503 });
      }
      return response;
    }

    let issuedAt = 0;
    try {
      const payload = accessToken?.split('.')[1];
      issuedAt = payload ? Number(JSON.parse(atob(payload)).iat) * 1000 : 0;
    } catch {
      issuedAt = 0;
    }
    let forceLoginAfterMinutes = 0;
    if (profile?.tenant_id) {
      const { data: tenant } = await admin.from('tenants').select('settings').eq('id', profile.tenant_id).maybeSingle();
      const settings = tenant?.settings as { security?: { forceLoginAfterMinutes?: unknown } } | null;
      const configured = Number(settings?.security?.forceLoginAfterMinutes ?? 0);
      if (Number.isInteger(configured) && configured > 0) forceLoginAfterMinutes = configured;
    }
    const state = getSessionControlState({
      forceLogoutAt: profile?.force_logout_at ?? null,
      requireReauth: Boolean(profile?.require_reauth),
      requireReauthAt: profile?.require_reauth_at ?? null,
      lastCredentialCheckAt: user.last_sign_in_at ?? null,
      forceLoginAfterMinutes,
      isActive: profile?.is_active ?? null,
      tokenIssuedAt: issuedAt * 1000,
    });
    if (state === 'active') return response;

    const reason = state === 'FORCE_LOGOUT' ? 'force_logout' : 'force_login';
    const api = request.nextUrl.pathname.startsWith('/api/');
    if (api) {
      const denied = NextResponse.json(
        { error: reason === 'force_logout' ? 'Session revoked' : 'Re-authentication required', code: reason === 'force_logout' ? 'FORCE_LOGOUT' : 'FORCE_LOGIN_REQUIRED' },
        { status: 401 }
      );
      clearAuthCookies(denied, request);
      return denied;
    }

    const alreadyAtLogin = request.nextUrl.pathname === '/login';
    const destination = reason === 'force_login' && !alreadyAtLogin
      ? forceLoginUrl(request.nextUrl)
      : new URL(`/login?reason=${reason}`, request.url);
    const redirect = NextResponse.redirect(destination);
    clearAuthCookies(redirect, request);
    return redirect;
  } catch {
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
