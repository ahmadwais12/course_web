'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks the browser's online/offline state using the native `online` and
 * `offline` window events. Zero polling — no ping or heartbeat requests.
 *
 * The state is initialised to `true` so server render and the first client
 * render match (avoids hydration mismatches); the real value is synced as
 * soon as the component mounts.
 */
export function useNetworkStatus(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const sync = () => setIsOnline(navigator.onLine);
    sync(); // reflect the current state immediately after mount

    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  return isOnline;
}

export default useNetworkStatus;
