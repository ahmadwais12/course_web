'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { invalidateClientCache } from '@/lib/client-fetch-cache';

const LOGOUT_KEY = 'dreamflow:session-logout';

export default function SessionSync() {
  const router = useRouter();

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOGOUT_KEY || !event.newValue) return;
      void (async () => {
        await createClient().auth.signOut({ scope: 'local' });
        invalidateClientCache();
        window.localStorage.removeItem('emis_user');
        window.localStorage.removeItem('emis_role');
        router.replace('/login');
        router.refresh();
      })();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [router]);

  return null;
}
