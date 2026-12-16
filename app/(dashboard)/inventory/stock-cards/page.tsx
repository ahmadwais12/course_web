import { Suspense } from 'react';
import StockCardsPage from '@/components/inventory/StockCardsPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading stock cards…</div>}>
      <StockCardsPage />
    </Suspense>
  );
}
