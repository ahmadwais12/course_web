'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { can as canFn, canAll as canAllFn, canAny as canAnyFn } from '@/lib/rbac';
import { isPlatformRole } from '@/lib/platform-access';
import { ensureBrowserSession } from '@/lib/auth-session';
import { createClient } from '@/lib/supabase/client';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type PermissionsContextType = {
  abilities: string[];
  role: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
  can: (permission: string) => boolean;
  canAny: (permissions: string[]) => boolean;
  canAll: (permissions: string[]) => boolean;
};

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [abilities, setAbilities] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const supabase = createClient();
      const session = await ensureBrowserSession(supabase);

      for (let attempt = 0; attempt < 4; attempt++) {
        const res = await fetch('/api/abilities', { cache: 'no-store', credentials: 'include' });
        if (!res.ok) {
          if (attempt < 3) {
            await sleep(250 * (attempt + 1));
            continue;
          }
          setAbilities([]);
          setRole(null);
          return;
        }
        const data = await res.json();
        const nextAbilities = Array.isArray(data)
          ? data
          : Array.isArray(data?.abilities)
            ? data.abilities
            : [];
        const nextRole = Array.isArray(data) ? null : typeof data?.role === 'string' ? data.role : null;

        // Unsigned responses are HTTP 200 with an empty list. If a session exists,
        // the cookie was not ready yet — retry instead of locking the page.
        if (session?.user && !nextRole && nextAbilities.length === 0 && attempt < 3) {
          await sleep(250 * (attempt + 1));
          continue;
        }

        setAbilities(nextAbilities);
        setRole(nextRole);
        return;
      }
    } catch {
      setAbilities([]);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    // Login is a client navigation, so this provider stays mounted. The first
    // fetch often ran on /login with no session and returned []. Reload
    // abilities whenever auth state changes so the sidebar can show pages.
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED' ||
        event === 'INITIAL_SESSION'
      ) {
        void refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [refresh]);

  const platformAccess = isPlatformRole(role);

  const value = useMemo(
    () => ({
      abilities,
      role,
      loading,
      refresh,
      can: (p: string) => platformAccess || canFn(abilities, p),
      canAny: (ps: string[]) => platformAccess || canAnyFn(abilities, ps),
      canAll: (ps: string[]) => platformAccess || canAllFn(abilities, ps),
    }),
    [abilities, role, loading, refresh, platformAccess]
  );

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const ctx = useContext(PermissionsContext);
  if (!ctx) throw new Error('usePermissions must be used within PermissionsProvider');
  return ctx;
}
