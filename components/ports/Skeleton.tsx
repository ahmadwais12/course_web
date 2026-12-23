'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type SkeletonProps = {
  className?: string;
};

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('emis-shimmer rounded-lg bg-muted', className)}
      aria-hidden
    />
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="min-w-max space-y-2 p-2" role="status" aria-label="Loading">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(7rem, 1fr))` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={`h-${i}`} className="h-3" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(7rem, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-8" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-card">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

/** Full-page placeholder used while a route or page shell is opening. */
export function PageSkeleton() {
  return (
    <div className="w-full space-y-4" role="status" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-3 shadow-card">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Skeleton className="h-10 w-full max-w-[240px]" />
          <Skeleton className="ms-auto h-10 w-24" />
        </div>
        <TableSkeleton rows={6} cols={5} />
      </div>
    </div>
  );
}
