import type { Session, SupabaseClient } from '@supabase/supabase-js';

const SESSION_BACKUP_KEY = 'pouyan:auth-tokens';

type SessionBackup = {
  access_token: string;
  refresh_token: string;
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readHashTokens(): SessionBackup | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  if (!raw.includes('access_token')) return null;
  const params = new URLSearchParams(raw);
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) return null;
  return { access_token, refresh_token };
}

function clearAuthHash() {
  if (typeof window === 'undefined') return;
  if (!window.location.hash.includes('access_token')) return;
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
}

function readSessionBackup(): SessionBackup | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionBackup>;
    if (!parsed.access_token || !parsed.refresh_token) return null;
    return { access_token: parsed.access_token, refresh_token: parsed.refresh_token };
  } catch {
    return null;
  }
}

/** Keep a local copy so a reopen can restore login if the auth cookie is missing. */
export function persistSessionBackup(session: Session | null | undefined) {
  if (typeof window === 'undefined') return;
  if (!session?.access_token || !session.refresh_token) return;
  try {
    window.localStorage.setItem(
      SESSION_BACKUP_KEY,
      JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      } satisfies SessionBackup)
    );
  } catch {
    /* private mode */
  }
}

export function clearSessionBackup() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_BACKUP_KEY);
  } catch {
    /* ignore */
  }
}

async function sessionFromCookies(supabase: SupabaseClient, attempts: number): Promise<Session | null> {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) return session;
    if (attempt < attempts - 1) await wait(80 * (attempt + 1));
  }
  return null;
}

async function sessionFromUser(supabase: SupabaseClient): Promise<Session | null> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (user) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) return session;
    }
    // A network blip after the server restarts is not a logout.
    if (error && attempt < 2) {
      await wait(200 * (attempt + 1));
      continue;
    }
    if (!user) return null;
  }
  return null;
}

async function sessionFromTokens(
  supabase: SupabaseClient,
  tokens: SessionBackup
): Promise<Session | null> {
  const { data, error } = await supabase.auth.setSession(tokens);
  if (!error && data.session?.user) return data.session;
  return null;
}

/**
 * Recover the signed-in session after a full page open.
 * Cookies can take a moment to become readable, and getUser() needs the network.
 * Implicit magic-link redirects put tokens in the hash; PKCE clients ignore those
 * unless we call setSession ourselves.
 */
export async function restoreBrowserSession(supabase: SupabaseClient): Promise<Session | null> {
  const hashTokens = readHashTokens();
  if (hashTokens) {
    const hashSession = await sessionFromTokens(supabase, hashTokens);
    if (hashSession) {
      persistSessionBackup(hashSession);
      clearAuthHash();
      return hashSession;
    }
  }

  const waitingForHash = Boolean(hashTokens);
  const hasAuthCookie =
    typeof document !== 'undefined' && document.cookie.includes('-auth-token');
  const cookieSession = await sessionFromCookies(
    supabase,
    waitingForHash ? 12 : hasAuthCookie ? 8 : 2
  );
  if (cookieSession?.user) {
    persistSessionBackup(cookieSession);
    clearAuthHash();
    return cookieSession;
  }

  const backup = readSessionBackup();
  if (backup) {
    const restored = await sessionFromTokens(supabase, backup);
    if (restored?.user) {
      persistSessionBackup(restored);
      return restored;
    }
  }

  const userSession = await sessionFromUser(supabase);
  if (userSession?.user) {
    persistSessionBackup(userSession);
    return userSession;
  }

  return null;
}

/**
 * Dashboard pages mount before cookies/local backup are applied. Wait until that
 * restore finishes so signed-in API calls are not treated as logged out.
 */
export async function ensureBrowserSession(supabase: SupabaseClient): Promise<Session | null> {
  let session = await restoreBrowserSession(supabase);
  if (session?.user) return session;

  const hasBackup = Boolean(readSessionBackup());
  const hasAuthCookie =
    typeof document !== 'undefined' && document.cookie.includes('-auth-token');
  if (!hasBackup && !hasAuthCookie) return null;

  await wait(300);
  session = await restoreBrowserSession(supabase);
  return session?.user ? session : null;
}

export async function syncBrowserSession(): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; unauthorized: boolean }> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch('/api/auth/sync', { method: 'POST' });
      const body = await response.json().catch(() => ({})) as Record<string, unknown>;
      if (response.status === 401) return { ok: false, unauthorized: true };
      if (response.ok && body?.id) return { ok: true, body };
    } catch {
      /* retry transient failures so a reopen does not look like a logout */
    }
    if (attempt < 2) await wait(150 * (attempt + 1));
  }
  return { ok: false, unauthorized: false };
}
