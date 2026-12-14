import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isPlatformRole } from '@/lib/platform-access';

/**
 * Platform-only gate for tenant/business registry operations.
 * A signed-in tenant Admin is not a platform administrator. Because the
 * returned client bypasses RLS, this check must happen before it is returned.
 */
export async function requireBusinessAdmin() {
  const auth = await createClient();
  const {
    data: { user },
    error: authError,
  } = await auth.auth.getUser();

  if (authError) return { error: 'Unable to validate session', status: 503 as const };
  if (!user) return { error: 'Sign in required', status: 401 as const };

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from('users')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return { error: 'Unable to verify platform permissions', status: 503 as const };
  }
  if (!profile || profile.is_active === false || !isPlatformRole(profile.role)) {
    return { error: 'Platform administrator access required', status: 403 as const };
  }

  return { admin, user, role: profile.role };
}
