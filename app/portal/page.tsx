'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PageLoader from '@/components/ports/PageLoader';
import { portalHomeForRole } from '@/lib/portals';
import { persistSessionBackup, restoreBrowserSession, syncBrowserSession } from '@/lib/auth-session';
import { createClient } from '@/lib/supabase/client';

/** Sends each signed-in role to the portal that matches it. */
export default function PortalEntryPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const session = await restoreBrowserSession(createClient());
        if (!session?.user) throw new Error('unauthenticated');
        persistSessionBackup(session);
        const synced = await syncBrowserSession();
        if (!synced.ok) {
          if (synced.unauthorized) throw new Error('unauthenticated');
          if (!cancelled) router.replace('/dashboard');
          return;
        }
        if (!cancelled) router.replace(portalHomeForRole(String(synced.body.role ?? '')));
      } catch (error) {
        const unauthenticated = error instanceof Error && error.message === 'unauthenticated';
        if (!cancelled) router.replace(unauthenticated ? '/login' : '/dashboard');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <PageLoader label="Routing to your portal…" />
    </div>
  );
}
