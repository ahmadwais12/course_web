'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const sizes = {
  sm: 'h-5 w-5',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
} as const;

/**
 * Shared page / section loader — brand-blue spinner.
 * Replaces BanterLoader / BrandLoader.
 */
export default function PageLoader({
  size = 'md',
  label,
  className,
}: {
  size?: keyof typeof sizes;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn('flex flex-col items-center justify-center gap-3', className)}
    >
      <Loader2
        className={cn('animate-spin text-[var(--brand)]', sizes[size])}
        aria-hidden
      />
      {label ? (
        <p className="m-0 text-sm font-medium text-muted-foreground">{label}</p>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
