import { CardSkeleton, TableSkeleton } from '@/components/ports/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="space-y-4 p-1" aria-busy="true" aria-live="polite">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-3 shadow-card">
        <TableSkeleton rows={6} cols={5} />
      </div>
    </div>
  );
}
