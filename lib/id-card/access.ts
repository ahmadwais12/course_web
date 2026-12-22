import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireDashboardUser, type DashboardSession } from '@/lib/dashboard-api';
import { loadUserAbilities } from '@/lib/abilities-server';
import { isPlatformRole } from '@/lib/platform-access';
import { GUARD_NAME } from '@/lib/rbac';
import { DEFAULT_PERMISSION_ACTIONS, buildPermissionName } from '@/lib/permission-modules';

const MODULE = 'id_cards';
const GRANT_SLUGS = ['ceo', 'super_admin', 'admin'] as const;

export async function ensureIdCardPermissions(admin: SupabaseClient) {
  const names = DEFAULT_PERMISSION_ACTIONS.map((action) => buildPermissionName(MODULE, action));
  const { data: existing } = await admin.from('permissions').select('id, name').eq('guard_name', GUARD_NAME).in('name', names);
  const have = new Set((existing ?? []).map((row) => String(row.name)));
  const missing = names.filter((name) => !have.has(name)).map((name) => ({ name, guard_name: GUARD_NAME }));
  if (missing.length) {
    await admin.from('permissions').insert(missing);
  }

  const { data: perms } = await admin.from('permissions').select('id, name').eq('guard_name', GUARD_NAME).in('name', names);
  const { data: roles } = await admin.from('roles').select('id, slug').eq('guard_name', GUARD_NAME).in('slug', [...GRANT_SLUGS]);
  const rows = [];
  for (const role of roles ?? []) {
    for (const perm of perms ?? []) {
      rows.push({ role_id: String(role.id), permission_id: String(perm.id) });
    }
  }
  if (rows.length) {
    await admin.from('role_has_permissions').upsert(rows, { onConflict: 'role_id,permission_id', ignoreDuplicates: true });
  }
}

export async function requireIdCardAccess(action: 'view' | 'create' | 'edit' | 'delete' = 'view'): Promise<
  | { ok: true; session: DashboardSession }
  | { ok: false; response: NextResponse }
> {
  const auth = await requireDashboardUser();
  if (!auth.ok) return auth;
  try {
    await ensureIdCardPermissions(auth.session.admin);
  } catch {
    // Directory still loads if permission rows cannot be written.
  }

  if (isPlatformRole(auth.session.role) || auth.session.role === 'admin') {
    return auth;
  }

  const permission = await loadUserAbilities(auth.session.admin, auth.session.userId);
  if (permission.error) {
    return { ok: false, response: NextResponse.json({ error: 'Unable to verify ID card permissions' }, { status: 503 }) };
  }
  const needed = buildPermissionName(MODULE, action);
  if (!permission.abilities.includes(needed) && !permission.abilities.includes(buildPermissionName(MODULE, 'view'))) {
    return { ok: false, response: NextResponse.json({ error: 'ID card access required' }, { status: 403 }) };
  }
  if (action !== 'view' && !permission.abilities.includes(needed)) {
    return { ok: false, response: NextResponse.json({ error: 'ID card edit access required' }, { status: 403 }) };
  }
  return auth;
}
