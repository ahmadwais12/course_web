'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { PageSkeleton } from './Skeleton';

/**
 * Shared page / section loader. Uses the Ports skeleton instead of a circle spinner.
 */
export default function PageLoader({
  label,
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn('w-full', className)}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      <PageSkeleton />
    </div>
  );
}
