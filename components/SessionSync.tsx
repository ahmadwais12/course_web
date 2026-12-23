'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { invalidateClientCache } from '@/lib/client-fetch-cache';
import { clearSessionBackup, persistSessionBackup, restoreBrowserSession } from '@/lib/auth-session';

const LOGOUT_KEY = 'pouyan:session-logout';

function isForcedLoginPage() {
  if (window.location.pathname !== '/login') return false;
  const reason = new URLSearchParams(window.location.search).get('reason');
  return reason === 'force_logout' || reason === 'force_login';
}

export default function SessionSync() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Keep the backup in step with refreshed tokens. Explicit logout paths
      // clear it; a transient SIGNED_OUT must not wipe a still-valid session.
      if (session) persistSessionBackup(session);
    });

    if (isForcedLoginPage()) {
      clearSessionBackup();
    } else {
      void restoreBrowserSession(supabase);
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOGOUT_KEY || !event.newValue) return;
      void (async () => {
        await supabase.auth.signOut({ scope: 'local' });
        invalidateClientCache();
        window.localStorage.removeItem('emis_user');
        window.localStorage.removeItem('emis_role');
        clearSessionBackup();
        router.replace('/login');
        router.refresh();
      })();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, [router]);

  return null;
}
