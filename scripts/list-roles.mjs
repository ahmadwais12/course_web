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

const { data: roles, error } = await admin
  .from('roles')
  .select('id, name, slug')
  .eq('guard_name', 'web')
  .order('name');
if (error) {
  console.error(error.message);
  process.exit(1);
}
console.log(JSON.stringify(roles, null, 2));

const { data: tables } = await admin.rpc('to_regclass', { }).maybeSingle?.();
// check if businesses exists via select
const { error: bizErr } = await admin.from('businesses').select('id').limit(1);
console.log('businesses table:', bizErr ? bizErr.message : 'exists');
