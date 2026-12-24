import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isPlatformRole } from '@/lib/platform-access';

const NON_STAFF_ROLES = new Set(['student', 'guardian', 'parent']);

export type DashboardSession = {
  admin: ReturnType<typeof createSupabaseAdminClient>;
  userId: string;
  role: string;
  tenantId: string | null;
  isPlatformUser: boolean;
};

export type DashboardAuthResult =
  | { ok: true; session: DashboardSession }
  | { ok: false; response: NextResponse };

/**
 * Authenticate against Supabase Auth, then load the authoritative server-side
 * profile. Never use user_metadata for authorization: users can edit it.
 * Service-role access is returned only after profile, active-state, role and
 * tenant context have been validated.
 */
export async function requireDashboardUser(): Promise<DashboardAuthResult> {
  const auth = await createClient();
  const {
    data: { user },
    error: authError,
  } = await auth.auth.getUser();

  if (authError) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unable to validate session' }, { status: 503 }),
    };
  }
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: 'Sign in required' }, { status: 401 }) };
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from('users')
    .select('id, role, tenant_id, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unable to verify account permissions' }, { status: 503 }),
    };
  }
  if (!profile || profile.is_active !== true) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Active staff profile required' }, { status: 403 }),
    };
  }

  const role = String(profile.role ?? '').trim().toLowerCase();
  if (!role || NON_STAFF_ROLES.has(role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Staff access required' }, { status: 403 }),
    };
  }

  const isPlatformUser = isPlatformRole(role);
  if (!isPlatformUser && !profile.tenant_id) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Your account is not assigned to an organization' }, { status: 403 }),
    };
  }

  return {
    ok: true,
    session: {
      admin,
      userId: user.id,
      role,
      tenantId: profile.tenant_id ?? null,
      isPlatformUser,
    },
  };
}

export function dashboardError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : fallback;
  return NextResponse.json({ error: message }, { status: 500 });
}


/** Global role/permission catalog changes are restricted to platform operators. */
export async function requirePlatformAdmin() {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth;
  if (!auth.session.isPlatformUser) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Platform administrator access required' }, { status: 403 }),
    };
  }
  return auth;
}

/** Tenant user administration: tenant Admin or a verified platform operator. */
export async function requireTenantAdmin() {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth;
  if (
    !auth.session.isPlatformUser &&
    auth.session.role !== 'admin' &&
    auth.session.role !== 'branch_manager'
  ) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Organization administrator access required' }, { status: 403 }),
    };
  }
  return auth;
}
