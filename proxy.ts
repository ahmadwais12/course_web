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

function validationUnavailable(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Session validation unavailable' }, { status: 503 });
  }
  return new NextResponse('Session validation is temporarily unavailable. Please retry.', {
    status: 503,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function proxy(request: NextRequest) {
  const { response, user, accessToken } = await updateSession(request);
  if (!user) return response;

  try {
    const admin = createSupabaseAdminClient();
    let profile: {
      force_logout_at?: string | null;
      require_reauth?: boolean | null;
      require_reauth_at?: string | null;
      is_active: boolean | null;
      tenant_id: string | null;
    } | null = null;

    const primary = await admin
      .from('users')
      .select('force_logout_at, require_reauth, require_reauth_at, is_active, tenant_id')
      .eq('id', user.id)
      .maybeSingle();

    if (primary.error && /force_logout_at|require_reauth_at|require_reauth/i.test(primary.error.message)) {
      // Backward-compatible fallback only for optional session-control columns.
      // The account status and tenant columns remain mandatory.
      const fallback = await admin
        .from('users')
        .select('is_active, tenant_id')
        .eq('id', user.id)
        .maybeSingle();
      if (fallback.error || !fallback.data) return validationUnavailable(request);
      profile = {
        ...fallback.data,
        force_logout_at: null,
        require_reauth: false,
        require_reauth_at: null,
      };
    } else if (primary.error) {
      return validationUnavailable(request);
    } else {
      profile = primary.data;
    }

    if (!profile || profile.is_active === false) {
      const denied = NextResponse.json({ error: 'Account is inactive' }, { status: 401 });
      clearAuthCookies(denied, request);
      return denied;
    }

    let tokenIssuedAt = 0;
    try {
      const payload = accessToken?.split('.')[1];
      tokenIssuedAt = payload ? Number(JSON.parse(atob(payload)).iat) * 1000 : 0;
    } catch {
      tokenIssuedAt = 0;
    }

    let forceLoginAfterMinutes = 0;
    if (profile.tenant_id) {
      const { data: tenant, error: tenantError } = await admin
        .from('tenants')
        .select('settings')
        .eq('id', profile.tenant_id)
        .maybeSingle();
      if (tenantError) return validationUnavailable(request);
      const settings = tenant?.settings as { security?: { forceLoginAfterMinutes?: unknown } } | null;
      const configured = Number(settings?.security?.forceLoginAfterMinutes ?? 0);
      if (Number.isInteger(configured) && configured > 0) forceLoginAfterMinutes = configured;
    }

    const state = getSessionControlState({
      forceLogoutAt: profile.force_logout_at ?? null,
      requireReauth: Boolean(profile.require_reauth),
      requireReauthAt: profile.require_reauth_at ?? null,
      lastCredentialCheckAt: user.last_sign_in_at ?? null,
      forceLoginAfterMinutes,
      isActive: profile.is_active,
      // tokenIssuedAt is already milliseconds; do not multiply it again.
      tokenIssuedAt,
    });
    if (state === 'active') return response;

    const reason = state === 'FORCE_LOGOUT' ? 'force_logout' : 'force_login';
    const api = request.nextUrl.pathname.startsWith('/api/');
    if (api) {
      const denied = NextResponse.json(
        {
          error: reason === 'force_logout' ? 'Session revoked' : 'Re-authentication required',
          code: reason === 'force_logout' ? 'FORCE_LOGOUT' : 'FORCE_LOGIN_REQUIRED',
        },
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
    // Fail closed: never serve protected content when session validation fails.
    return validationUnavailable(request);
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
