'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageLoader from '@/components/ports/PageLoader';
import DashboardLayout from '@/components/DashboardLayout';
import type { NavUser } from '@/components/NavUserMenu';
import { PortalDataProvider } from '@/components/portal/PortalDataContext';
import { DataRefreshProvider } from '@/context/DataRefreshContext';
import {
  PORTALS,
  canOpenPortal,
  portalHomeForRole,
  type PortalId,
} from '@/lib/portals';
import { createClient } from '@/lib/supabase/client';
import { restoreBrowserSession, syncBrowserSession } from '@/lib/auth-session';

type Session = { role: string; user: NavUser };

/** Survive layout remounts so portal navigation never flashes the loader. */
let cachedSession: Session | null = null;

const USER_KEY = 'emis_user';

/** Last known profile — lets the portal paint before the network answers. */
function readStoredSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as NavUser;
    if (!stored?.role) return null;
    return {
      role: stored.role,
      user: stored,
    };
  } catch {
    return null;
  }
}

/**
 * Portal routes reuse the same DashboardLayout + Sidebar chrome as /dashboard.
 * Only auth gating + PortalDataProvider are portal-specific.
 */
export default function PortalShell({
  portal,
  children,
}: {
  portal: PortalId;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(cachedSession);

  useEffect(() => {
    if (session) return;
    const stored = readStoredSession();
    if (stored && canOpenPortal(stored.role, portal)) {
      setSession(stored);
      return;
    }
    let cancelled = false;
    (async () => {
      const authSession = await restoreBrowserSession(createClient());
      const userMeta = authSession?.user?.user_metadata ?? {};
      const role = typeof userMeta.role === 'string' ? userMeta.role : '';
      if (cancelled || !role || !canOpenPortal(role, portal)) return;
      setSession({
        role,
        user: {
          id: authSession?.user.id,
          name: userMeta.full_name || authSession?.user.email,
          email: authSession?.user.email,
          role,
          avatarUrl: userMeta.avatar_url ?? null,
        },
      });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once on mount
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const synced = await syncBrowserSession();
        if (!synced.ok) {
          if (synced.unauthorized) throw new Error('unauthenticated');
          const existing = await restoreBrowserSession(createClient());
          if (!existing?.user) throw new Error('unauthenticated');
          return;
        }
        const body = synced.body;

        const role = String(body.role ?? '');
        cachedSession = {
          role,
          user: {
            id: typeof body.id === 'string' ? body.id : undefined,
            name: typeof body.name === 'string' ? body.name : null,
            email: typeof body.email === 'string' ? body.email : null,
            role,
            avatarUrl: typeof body.avatarUrl === 'string' ? body.avatarUrl : null,
          },
        };
        if (!cancelled) window.localStorage.setItem(USER_KEY, JSON.stringify(cachedSession.user));

        if (cancelled) return;

        if (!canOpenPortal(role, portal)) {
          router.replace(portalHomeForRole(role));
          return;
        }
        setSession(cachedSession);
      } catch {
        cachedSession = null;
        if (!cancelled) router.replace('/login');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [portal, router]);

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <PageLoader label={`Opening ${PORTALS[portal].name}…`} />
      </div>
    );
  }

  return (
    <DataRefreshProvider>
      <PortalDataProvider portal={portal}>
        <DashboardLayout role={session.role} user={session.user}>
          {children}
        </DashboardLayout>
      </PortalDataProvider>
    </DataRefreshProvider>
  );
}
