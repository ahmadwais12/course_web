'use client';

import { WifiOff } from 'lucide-react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

/**
 * Non-intrusive global alert that appears only while the device is offline.
 * Mounted once in the root layout.
 */
export default function OfflineBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-0 z-[200] flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-amber-950 shadow-lg"
    >
      <WifiOff size={16} className="shrink-0" />
      <span>You&apos;re offline. Changes may not be saved until your connection returns.</span>
    </div>
  );
}
