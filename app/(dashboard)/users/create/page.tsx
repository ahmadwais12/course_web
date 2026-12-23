'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageSkeleton } from '@/components/ports';

/** Create Users is merged into User Management (/users) like KMS Add User modal. */
export default function CreateUsersRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/users');
  }, [router]);
  return <PageSkeleton />;
}
