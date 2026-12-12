import { CardSkeleton } from '@/components/ports/Skeleton';

export default function PortalLoading() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6" aria-busy="true" aria-live="polite">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" aria-hidden />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-card">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded-xl bg-muted" aria-hidden />
          ))}
        </div>
      </div>
    </div>
  );
}
