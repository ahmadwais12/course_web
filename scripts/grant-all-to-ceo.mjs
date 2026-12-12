/**
 * Grant EVERY permission to CEO (and Super Admin).
 * Usage: node scripts/grant-all-to-ceo.mjs
 */
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const i = trimmed.indexOf('=');
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    let val = trimmed.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE ||
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing Supabase URL or service role key');
  process.exit(1);
}

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const FULL = ['ceo', 'super_admin'];

const { data: perms, error: permErr } = await admin
  .from('permissions')
  .select('id, name')
  .eq('guard_name', 'web');
if (permErr) {
  console.error(permErr.message);
  process.exit(1);
}

// Prefer non-deleted if column exists — already selected all; filter client-side if needed
const permissionIds = (perms ?? []).map((p) => p.id);
const portalCount = (perms ?? []).filter((p) => String(p.name).startsWith('portal_')).length;
const pageCount = permissionIds.length - portalCount;

const { data: roles, error: roleErr } = await admin
  .from('roles')
  .select('id, slug, name')
  .eq('guard_name', 'web')
  .in('slug', FULL);
if (roleErr) {
  console.error(roleErr.message);
  process.exit(1);
}

if (!roles?.length) {
  console.error('CEO / Super Admin roles not found');
  process.exit(1);
}

const results = {};

for (const role of roles) {
  // Full replace sync like Karwann SuperAdmin syncPermissions(all)
  const { error: delErr } = await admin
    .from('role_has_permissions')
    .delete()
    .eq('role_id', role.id);
  if (delErr) {
    console.error(delErr.message);
    process.exit(1);
  }

  let linked = 0;
  for (let i = 0; i < permissionIds.length; i += 200) {
    const slice = permissionIds.slice(i, i + 200).map((permission_id) => ({
      role_id: role.id,
      permission_id,
    }));
    const { error } = await admin.from('role_has_permissions').insert(slice);
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    linked += slice.length;
  }

  const { count, error: countErr } = await admin
    .from('role_has_permissions')
    .select('*', { count: 'exact', head: true })
    .eq('role_id', role.id);
  if (countErr) {
    console.error(countErr.message);
    process.exit(1);
  }

  results[role.slug] = {
    roleId: role.id,
    inserted: linked,
    verifiedCount: count,
  };
}

console.log(
  JSON.stringify(
    {
      totalPermissions: permissionIds.length,
      portalPermissions: portalCount,
      otherPermissions: pageCount,
      roles: results,
      ok: Object.values(results).every((r) => r.verifiedCount === permissionIds.length),
    },
    null,
    2
  )
);
