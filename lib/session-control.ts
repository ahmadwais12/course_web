export type SessionControlState = 'active' | 'FORCE_LOGOUT' | 'FORCE_LOGIN_REQUIRED';

export function getSessionControlState(input: {
  forceLogoutAt: string | null;
  requireReauth: boolean;
  requireReauthAt: string | null;
  lastCredentialCheckAt: string | null;
  forceLoginAfterMinutes?: number;
  now?: number;
  isActive: boolean | null;
  tokenIssuedAt: number;
}): SessionControlState {
  if (input.isActive === false) return 'FORCE_LOGOUT';
  const logoutAt = input.forceLogoutAt ? Date.parse(input.forceLogoutAt) : 0;
  if (logoutAt && input.tokenIssuedAt < logoutAt) return 'FORCE_LOGOUT';
  const reauthAt = input.requireReauthAt ? Date.parse(input.requireReauthAt) : 0;
  const credentialCheckAt = input.lastCredentialCheckAt ? Date.parse(input.lastCredentialCheckAt) : 0;
  if (input.requireReauth && (!reauthAt || credentialCheckAt < reauthAt)) return 'FORCE_LOGIN_REQUIRED';
  const interval = input.forceLoginAfterMinutes ?? 0;
  if (interval > 0 && credentialCheckAt > 0 && (input.now ?? Date.now()) >= credentialCheckAt + interval * 60_000) {
    return 'FORCE_LOGIN_REQUIRED';
  }
  return 'active';
}

export function forceLoginUrl(currentUrl: URL): URL {
  const destination = new URL('/login', currentUrl);
  destination.searchParams.set('reason', 'force_login');
  destination.searchParams.set('callbackUrl', `${currentUrl.pathname}${currentUrl.search}`);
  return destination;
}
