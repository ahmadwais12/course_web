import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ports/Skeleton';
import StockCardsPage from '@/components/inventory/StockCardsPage';

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StockCardsPage />
    </Suspense>
  );
}
