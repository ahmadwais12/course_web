/**
 * Seed portal CRUD permissions + grant to roles / CEO.
 * Usage: node scripts/seed-portal-permissions.mjs
 *
 * Prefer: POST /api/permissions/seed (uses lib/permission-seed.ts) while logged in as admin.
 * This script mirrors that for local DB without a browser session.
 */
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { pathToFileURL } from 'url';
import path from 'path';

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

// Dynamic import of compiled-ish TS via next isn't available — parse portals from source.
const portalsSrc = fs.readFileSync('lib/portals.ts', 'utf8');
const hrefs = [...portalsSrc.matchAll(/href: '(\/(?:student|guardian|teacher|employee|leave)[^']*)'/g)].map(
  (m) => m[1]
);

function moduleFromPath(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return null;
  if (parts.length === 1) return `portal_${parts[0]}`;
  const rest = parts
    .slice(1)
    .join('_')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `portal_${parts[0]}_${rest}`;
}

const modules = new Set(['portal_student', 'portal_guardian', 'portal_teacher', 'portal_employee', 'portal_leave']);
for (const href of hrefs) {
  const mod = moduleFromPath(href);
  if (mod) modules.add(mod);
}

const actions = ['create', 'edit', 'delete', 'view'];
const names = [];
for (const mod of modules) for (const a of actions) names.push(`${mod}.${a}`);

const FULL = ['ceo', 'super_admin'];
const ROLE_PREFIXES = {
  student: ['portal_student', 'portal_leave'],
  guardian: ['portal_guardian'],
  parent: ['portal_guardian'],
  teacher: ['portal_teacher', 'portal_employee', 'portal_leave'],
  admin: ['portal_employee', 'portal_leave'],
  branch_manager: ['portal_employee', 'portal_leave'],
  staff: ['portal_employee', 'portal_leave'],
  academic_support: ['portal_employee', 'portal_leave'],
  accountant: ['portal_employee', 'portal_leave'],
  cashier: ['portal_employee', 'portal_leave'],
  librarian: ['portal_employee', 'portal_leave'],
  receptionist: ['portal_employee', 'portal_leave'],
  hr_manager: ['portal_employee', 'portal_leave'],
  inventory_manager: ['portal_employee', 'portal_leave'],
  it_support: ['portal_employee', 'portal_leave'],
  maintenance: ['portal_employee', 'portal_leave'],
  event_manager: ['portal_employee', 'portal_leave'],
  complaint_manager: ['portal_employee', 'portal_leave'],
};

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: existing, error: exErr } = await admin
  .from('permissions')
  .select('id, name')
  .eq('guard_name', 'web');
if (exErr) {
  console.error(exErr.message);
  process.exit(1);
}

const byName = new Map((existing ?? []).map((r) => [r.name, r.id]));
const toInsert = names.filter((n) => !byName.has(n)).map((name) => ({ name, guard_name: 'web' }));

let created = 0;
for (let i = 0; i < toInsert.length; i += 100) {
  const slice = toInsert.slice(i, i + 100);
  if (!slice.length) break;
  const { data, error } = await admin.from('permissions').insert(slice).select('id, name');
  if (error) {
    console.error(error.message);
    process.exit(1);
  }
  created += (data ?? []).length;
  for (const row of data ?? []) byName.set(row.name, row.id);
}

const { data: allPerms, error: allErr } = await admin
  .from('permissions')
  .select('id, name')
  .eq('guard_name', 'web');
if (allErr) {
  console.error(allErr.message);
  process.exit(1);
}

const { data: roles, error: rolesErr } = await admin
  .from('roles')
  .select('id, slug')
  .eq('guard_name', 'web');
if (rolesErr) {
  console.error(rolesErr.message);
  process.exit(1);
}

let linked = 0;
const grants = {};

for (const role of roles ?? []) {
  const slug = role.slug;
  let namesForRole;
  if (FULL.includes(slug)) {
    namesForRole = (allPerms ?? []).map((p) => p.name);
  } else {
    const prefixes = ROLE_PREFIXES[slug] || [];
    namesForRole = names.filter((n) => {
      const mod = n.slice(0, n.lastIndexOf('.'));
      return prefixes.some((p) => mod === p || mod.startsWith(`${p}_`));
    });
  }
  const ids = [...new Set(namesForRole.map((n) => byName.get(n)).filter(Boolean))];
  grants[slug] = ids.length;
  for (let i = 0; i < ids.length; i += 200) {
    const slice = ids.slice(i, i + 200).map((permission_id) => ({
      role_id: role.id,
      permission_id,
    }));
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
      portalModules: modules.size,
      permissionNames: names.length,
      created,
      roleGrants: grants,
      linksUpserted: linked,
    },
    null,
    2
  )
);

void path;
void pathToFileURL;
