'use client';

import { useEffect } from 'react';
import { installClientFetchCache } from '@/lib/client-fetch-cache';

/** Installs the shared GET cache before any page effect can fire. */
export default function ClientCacheInstaller() {
  useEffect(() => {
    installClientFetchCache();
  }, []);
  return null;
}
