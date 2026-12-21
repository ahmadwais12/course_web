import type { Session, SupabaseClient } from '@supabase/supabase-js';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readHashTokens(): { access_token: string; refresh_token: string } | null {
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

/**
 * Recover the signed-in session after a full page open.
 * Cookies can take a moment to become readable, and getUser() needs the network.
 * Implicit magic-link redirects put tokens in the hash; PKCE clients ignore those
 * unless we call setSession ourselves.
 */
export async function restoreBrowserSession(supabase: SupabaseClient): Promise<Session | null> {
  const hashTokens = readHashTokens();
  if (hashTokens) {
    const { data, error } = await supabase.auth.setSession(hashTokens);
    if (!error && data.session?.user) {
      clearAuthHash();
      return data.session;
    }
  }

  const waitingForHash = Boolean(hashTokens);
  const attempts = waitingForHash ? 12 : 3;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      clearAuthHash();
      return session;
    }
    if (attempt < attempts - 1) await wait(waitingForHash ? 80 : 40 * (attempt + 1));
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: { session } } = await supabase.auth.getSession();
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
