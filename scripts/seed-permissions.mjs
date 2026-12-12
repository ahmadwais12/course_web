/**
 * Seed default module CRUD permissions and grant all to CEO + Super Admin.
 * Usage: node scripts/seed-permissions.mjs
 */
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(path) {
  if (!fs.existsSync(path)) return;
  for (const line of fs.readFileSync(path, 'utf8').split(/\r?\n/)) {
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
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or service role key');
  process.exit(1);
}

const src = fs.readFileSync('lib/permission-modules.ts', 'utf8');
const mods = [...src.matchAll(/value: '([a-z0-9_]+)'/g)].map((m) => m[1]);
const actions = ['create', 'edit', 'delete', 'view'];
const names = [];
for (const m of mods) for (const a of actions) names.push(`${m}.${a}`);

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const GUARD = 'web';
const FULL = ['ceo', 'super_admin'];

const { data: existing, error: exErr } = await admin
  .from('permissions')
  .select('id, name')
  .eq('guard_name', GUARD);
if (exErr) {
  console.error(exErr.message);
  process.exit(1);
}

const byName = new Map((existing ?? []).map((r) => [r.name, r.id]));
const toInsert = names
  .filter((n) => !byName.has(n))
  .map((name) => ({ name, guard_name: GUARD }));

let created = 0;
if (toInsert.length) {
  // insert in chunks
  const chunk = 100;
  for (let i = 0; i < toInsert.length; i += chunk) {
    const slice = toInsert.slice(i, i + chunk);
    const { data, error } = await admin.from('permissions').insert(slice).select('id, name');
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    created += (data ?? []).length;
    for (const row of data ?? []) byName.set(row.name, row.id);
  }
}

const { data: allPerms, error: allErr } = await admin
  .from('permissions')
  .select('id')
  .eq('guard_name', GUARD);
if (allErr) {
  console.error(allErr.message);
  process.exit(1);
}
const permissionIds = (allPerms ?? []).map((r) => r.id);

const { data: roles, error: rolesErr } = await admin
  .from('roles')
  .select('id, slug')
  .eq('guard_name', GUARD)
  .in('slug', FULL);
if (rolesErr) {
  console.error(rolesErr.message);
  process.exit(1);
}

let linked = 0;
for (const role of roles ?? []) {
  const rows = permissionIds.map((permission_id) => ({
    role_id: role.id,
    permission_id,
  }));
  const chunk = 200;
  for (let i = 0; i < rows.length; i += chunk) {
    const slice = rows.slice(i, i + chunk);
    const { error } = await admin.from('role_has_permissions').upsert(slice, {
      onConflict: 'role_id,permission_id',
      ignoreDuplicates: true,
    });
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    linked += slice.length;
  }
}

console.log(
  JSON.stringify(
    {
      modules: mods.length,
      defaultNames: names.length,
      created,
      totalPermissions: permissionIds.length,
      fullAccessRoles: (roles ?? []).map((r) => r.slug),
      rolePermissionRowsUpserted: linked,
    },
    null,
    2
  )
);
