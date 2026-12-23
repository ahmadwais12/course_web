import { NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { AUTH_COOKIE_OPTIONS } from '@/lib/supabase/cookie-options';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { forceLoginUrl, getSessionControlState } from '@/lib/session-control';

function copySessionCookies(from: NextResponse, to: NextResponse) {
  for (const cookie of from.cookies.getAll()) {
    to.cookies.set(cookie.name, cookie.value, AUTH_COOKIE_OPTIONS);
  }
  for (const header of ['cache-control', 'expires', 'pragma']) {
    const value = from.headers.get(header);
    if (value) to.headers.set(header, value);
  }
  return to;
}

function clearAuthCookies(response: NextResponse, request: NextRequest) {
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith('sb-') && cookie.name.includes('-auth-token')) {
      response.cookies.set(cookie.name, '', { expires: new Date(0), path: '/' });
    }
  }
}

function validationUnavailable(request: NextRequest, sessionResponse: NextResponse) {
  const unavailable = request.nextUrl.pathname.startsWith('/api/')
    ? NextResponse.json({ error: 'Session validation unavailable' }, { status: 503 })
    : new NextResponse('Session validation is temporarily unavailable. Please retry.', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
  return copySessionCookies(sessionResponse, unavailable);
}

export async function proxy(request: NextRequest) {
  const { response, user, accessToken } = await updateSession(request);
  if (!user) return response;

  try {
    const admin = createSupabaseAdminClient();
    const primary = await admin
      .from('users')
      .select('is_active, tenant_id')
      .eq('id', user.id)
      .maybeSingle();

    if (primary.error || !primary.data) return validationUnavailable(request, response);

    let forceLogoutAt: string | null = null;
    let requireReauth = false;
    let requireReauthAt: string | null = null;
    const controls = await admin
      .from('users')
      .select('force_logout_at, require_reauth, require_reauth_at')
      .eq('id', user.id)
      .maybeSingle();
    if (!controls.error && controls.data) {
      forceLogoutAt = controls.data.force_logout_at ?? null;
      requireReauth = Boolean(controls.data.require_reauth);
      requireReauthAt = controls.data.require_reauth_at ?? null;
    }

    const profile = primary.data;
    if (profile.is_active !== true) {
      const denied = NextResponse.json({ error: 'Account is inactive' }, { status: 401 });
      clearAuthCookies(denied, request);
      return denied;
    }

    let tokenIssuedAt = 0;
    try {
      const payload = accessToken?.split('.')[1];
      if (payload) {
        const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
        const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
        tokenIssuedAt = Number(JSON.parse(atob(padded)).iat) * 1000;
      }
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
      if (tenantError) return validationUnavailable(request, response);
      const settings = tenant?.settings as { security?: { forceLoginAfterMinutes?: unknown } } | null;
      const configured = Number(settings?.security?.forceLoginAfterMinutes ?? 0);
      if (Number.isInteger(configured) && configured > 0) forceLoginAfterMinutes = configured;
    }

    const state = getSessionControlState({
      forceLogoutAt,
      requireReauth,
      requireReauthAt,
      lastCredentialCheckAt: user.last_sign_in_at ?? null,
      forceLoginAfterMinutes,
      isActive: profile.is_active,
      // tokenIssuedAt is already milliseconds; do not multiply it again.
      tokenIssuedAt,
    });
    if (state === 'active') {
      const path = request.nextUrl.pathname;
      const reason = request.nextUrl.searchParams.get('reason');
      if (path === '/login' && reason !== 'force_logout' && reason !== 'force_login') {
        const callback = request.nextUrl.searchParams.get('callbackUrl');
        const dest = callback?.startsWith('/') && !callback.startsWith('//') ? callback : '/portal';
        const redirect = NextResponse.redirect(new URL(dest, request.url));
        return copySessionCookies(response, redirect);
      }
      return response;
    }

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
    // Keep refreshed auth cookies even when the extra session checks fail.
    return validationUnavailable(request, response);
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
