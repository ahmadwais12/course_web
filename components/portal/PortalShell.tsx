'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PortalDataProvider } from '@/components/portal/PortalDataContext';
import {
  canOpenPortal,
  portalHomeForRole,
  type PortalId,
} from '@/lib/portals';
import { isPlatformRole } from '@/lib/platform-access';
import { createClient } from '@/lib/supabase/client';
import { persistSessionBackup, restoreBrowserSession, syncBrowserSession } from '@/lib/auth-session';
import { PageSkeleton } from '@/components/ports';

const USER_KEY = 'emis_user';
const ROLE_KEY = 'emis_role';

function readStoredRole(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as { role?: string | null };
      if (stored.role) return stored.role;
    }
  } catch {
    /* ignore */
  }
  return window.localStorage.getItem(ROLE_KEY);
}

/**
 * Portal segment wrapper — chrome comes from the shared DashboardAuthShell.
 * This only gates portal access and provides portal page data.
 */
export default function PortalShell({
  portal,
  children,
}: {
  portal: PortalId;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState<boolean | null>(() => {
    const role = readStoredRole();
    if (!role) return null;
    return isPlatformRole(role) || canOpenPortal(role, portal);
  });

  useEffect(() => {
    let cancelled = false;

    const applyRole = (role: string) => {
      if (!isPlatformRole(role) && !canOpenPortal(role, portal)) {
        setAllowed(false);
        router.replace(portalHomeForRole(role));
        return;
      }
      setAllowed(true);
    };

    const stored = readStoredRole();
    if (stored) applyRole(stored);

    (async () => {
      try {
        const supabase = createClient();
        let existing = await restoreBrowserSession(supabase);
        if (!existing?.user) {
          if (!cancelled) router.replace('/login');
          return;
        }
        persistSessionBackup(existing);

        let synced = await syncBrowserSession();
        if (cancelled) return;
        if (!synced.ok && synced.unauthorized) {
          existing = await restoreBrowserSession(supabase);
          if (!existing?.user) {
            router.replace('/login');
            return;
          }
          persistSessionBackup(existing);
          synced = await syncBrowserSession();
          if (cancelled) return;
        }
        if (synced.ok) {
          const role = String(synced.body.role ?? '');
          if (role) {
            window.localStorage.setItem(ROLE_KEY, role);
            applyRole(role);
            return;
          }
        }
        if (!synced.ok && synced.unauthorized) {
          router.replace('/login');
          return;
        }
        const role =
          typeof existing?.user?.user_metadata?.role === 'string'
            ? existing.user.user_metadata.role
            : readStoredRole();
        if (!role) {
          router.replace('/login');
          return;
        }
        applyRole(role);
      } catch {
        const existing = await restoreBrowserSession(createClient());
        if (!cancelled) router.replace(existing?.user ? portalHomeForRole(readStoredRole() || 'student') : '/login');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [portal, router]);

  // Keep the shared dashboard chrome visible while access is resolving.
  if (allowed !== true) return <PageSkeleton />;

  return <PortalDataProvider portal={portal}>{children}</PortalDataProvider>;
}
