import { createClient as createServiceClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { loadUserAbilities } from '@/lib/abilities-server';
import { requireDashboardUser } from '@/lib/dashboard-api';
import { isPlatformRole } from '@/lib/platform-access';
import { createClient } from '@/lib/supabase/server';

/** Service-role client for analytics writes/reads (bypasses RLS). */
export function createAnalyticsAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing Supabase service role for analytics');
  }
  return createServiceClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const ANALYTICS_VIEW_PERMISSIONS = [
  'observers.view',
  'visitors.view',
  'analytics.view',
  'reports.view',
  // Older KMS-style names still assigned on some roles
  'Team',
  'Reports',
  'Dashboard',
  'User Management',
] as const;

/**
 * Signed-in staff with System Viewer / Visitors / Reports access.
 * CEO and Super Admin always pass. Uses the same ability loader as the sidebar
 * so `{module}.view` names are recognized (legacy Team/Reports checks alone
 * returned Forbidden for current roles).
 */
export async function requireAnalyticsAccess() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const auth = await requireDashboardUser();
  if (!auth.ok) return { error: auth.response };

  if (isPlatformRole(auth.session.role)) {
    return { user: { id: auth.session.userId }, supabase: auth.session.admin };
  }

  const { abilities, error } = await loadUserAbilities(
    auth.session.admin,
    auth.session.userId
  );
  if (error) {
    return {
      error: NextResponse.json(
        { error: 'Unable to verify analytics access' },
        { status: 503 }
      ),
    };
  }

  const allowed = ANALYTICS_VIEW_PERMISSIONS.some((name) => abilities.includes(name));
  if (!allowed) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }

  return { user: { id: auth.session.userId }, supabase: auth.session.admin };
}
