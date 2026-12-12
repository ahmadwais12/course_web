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

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE,
  { auth: { persistSession: false } }
);

const { data: ceos } = await admin
  .from('users')
  .select('id, email, role, full_name')
  .eq('role', 'ceo')
  .limit(20);

const { data: ceoRole } = await admin
  .from('roles')
  .select('id, slug')
  .eq('slug', 'ceo')
  .maybeSingle();

const { count: permCount } = await admin
  .from('role_has_permissions')
  .select('*', { count: 'exact', head: true })
  .eq('role_id', ceoRole?.id);

console.log(JSON.stringify({ ceos, ceoRole, ceoPermissionLinks: permCount }, null, 2));

for (const u of ceos ?? []) {
  const { data: links } = await admin
    .from('model_has_roles')
    .select('role_id')
    .eq('model_id', u.id)
    .eq('model_type', 'user');
  console.log(u.email, 'model_has_roles', links);
}

const { data: linked } = await admin
  .from('model_has_roles')
  .select('model_id')
  .eq('role_id', ceoRole?.id);
console.log('users linked to ceo role', linked?.length, linked);
