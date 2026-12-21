'use client';

import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { createClient } from '@/lib/supabase/client';
import { restoreBrowserSession } from '@/lib/auth-session';
import { DataRefreshProvider } from '@/context/DataRefreshContext';
import PageLoader from '@/components/ports/PageLoader';
import { useRouter } from 'next/navigation';
import { invalidateClientCache } from '@/lib/client-fetch-cache';

const ROLE_KEY = 'emis_role';
const USER_KEY = 'emis_user';

type ShellUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  avatarUrl?: string | null;
};

function readCachedUser(): ShellUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as ShellUser) : null;
  } catch {
    return null;
  }
}

/** Survive layout remounts so the shell (sidebar/header) never flashes away. */
let cachedUser: ShellUser | null = null;
let cachedAuthed: boolean | null = null;
let cachedRole =
  (typeof window !== 'undefined' && window.localStorage.getItem(ROLE_KEY)) || 'user';

/**
 * Shared app shell — Sidebar + top bar stay mounted across route changes.
 * Only `{children}` (the page) swaps, so the whole site does not remount.
 */
export default function DashboardAuthShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [role, setRole] = useState<string>(cachedRole);
  const [authed, setAuthed] = useState<boolean | null>(cachedAuthed);
  const [user, setUser] = useState(cachedUser);

  useEffect(() => {
    let cancelled = false;

    const applyUser = (next: NonNullable<typeof cachedUser>) => {
      if (cachedUser?.id && next.id && cachedUser.id !== next.id) {
        invalidateClientCache();
      }
      if (next.role) {
        cachedRole = next.role;
        window.localStorage.setItem(ROLE_KEY, next.role);
        if (!cancelled) setRole(next.role);
      }
      cachedUser = next;
      window.localStorage.setItem(USER_KEY, JSON.stringify(next));
      if (!cancelled) setUser(next);
    };

    // Paint from the last stored profile before touching the network so a reload
    // shows the full shell immediately instead of a blocking loader.
    if (!cachedUser) {
      const stored = readCachedUser();
      if (stored) {
        cachedUser = stored;
        cachedAuthed = true;
        if (!cancelled) {
          setUser(stored);
          if (stored.role) {
            cachedRole = stored.role;
            setRole(stored.role);
          }
          setAuthed(true);
        }
      }
    }

    (async () => {
      // Local session check paints the shell immediately; the profile sync below
      // refreshes role/name in the background without blocking navigation.
      const session = await restoreBrowserSession(supabase);
      const authUser = session?.user;
      if (!authUser) {
        cachedAuthed = false;
        cachedUser = null;
        invalidateClientCache();
        window.localStorage.removeItem(USER_KEY);
        if (!cancelled) setAuthed(false);
        router.replace('/login');
        return;
      }
      if (!cachedUser || cachedUser.id !== authUser.id) {
        cachedUser = null;
        cachedRole = 'user';
        window.localStorage.removeItem(USER_KEY);
        window.localStorage.removeItem(ROLE_KEY);
        invalidateClientCache();
        if (!cancelled) {
          setUser(null);
          setRole('user');
        }
      }

      cachedAuthed = true;
      if (!cancelled) setAuthed(true);

      // Role and profile details are synchronized from the database profile.
      // Editable auth user_metadata is not an authorization source.

      try {
        const res = await fetch('/api/auth/sync', { method: 'POST' });
        const dbUser = await res.json();
        if (!cancelled && dbUser && !dbUser.error) {
          applyUser({
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            role: dbUser.role,
            avatarUrl: dbUser.avatarUrl,
          });
        }
      } catch {
        /* keep the role from the local session */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, router]);

  if (authed === false) {
    return (
      <div className="emis-shell flex min-h-screen items-center justify-center bg-background">
        <PageLoader className="animate-fade-in" label="Redirecting…" />
      </div>
    );
  }

  return (
    <DataRefreshProvider>
      <DashboardLayout role={role} user={user}>
        {children}
      </DashboardLayout>
    </DataRefreshProvider>
  );
}
