'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageSkeleton } from '@/components/ports';

export default function LegacyInventoryReportsPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/inventory/reports');
  }, [router]);
  return <PageSkeleton />;
}
