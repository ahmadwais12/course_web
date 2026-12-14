import 'server-only';

import { createClient as createServiceClient } from '@supabase/supabase-js';

/**
 * Server-only service-role client. Never accept a NEXT_PUBLIC_ service key:
 * Next.js exposes NEXT_PUBLIC_ variables to browser bundles.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE;
  if (!url || !key) {
    throw new Error('Missing server-only Supabase service role configuration');
  }
  return createServiceClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
