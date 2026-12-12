'use client';

import { Wifi, WifiOff } from 'lucide-react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { cn } from '@/lib/utils';

/**
 * Compact online/offline indicator icon. Reused in the dashboard navbar and the
 * profile page. Shows a green Wi-Fi icon when online and an amber Wi-Fi-off icon
 * when offline.
 */
export default function NetworkStatusBadge({
  className,
  showLabel = false,
}: {
  className?: string;
  /** Render the "Online" / "Offline" text next to the icon. */
  showLabel?: boolean;
}) {
  const isOnline = useNetworkStatus();
  const Icon = isOnline ? Wifi : WifiOff;
  const label = isOnline ? 'Online' : 'Offline';

  return (
    <span
      role="status"
      aria-label={`Network status: ${label}`}
      title={label}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-bold transition-colors',
        isOnline
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
        className
      )}
    >
      <Icon size={18} />
      {showLabel && <span>{label}</span>}
    </span>
  );
}
