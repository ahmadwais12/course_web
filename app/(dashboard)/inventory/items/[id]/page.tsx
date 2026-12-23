'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PageSkeleton } from '@/components/ports';

export default function InventoryItemRedirectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  useEffect(() => {
    if (!id) return;
    router.replace(`/inventory/items/${id}/transactions`);
  }, [id, router]);

  return <PageSkeleton />;
}
