/**
 * Apply businesses table migration via Postgres if DATABASE_URL / SUPABASE_DB_URL is set.
 * Usage: node scripts/apply-businesses-migration.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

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

loadEnvFile(path.join(root, '.env.local'));
loadEnvFile(path.join(root, '.env'));

const sqlPath = path.join(
  root,
  'supabase',
  'migrations',
  '20261124_businesses_and_branch_roles.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.SUPABASE_DB_URL ||
  process.env.POSTGRES_URL ||
  process.env.DIRECT_URL ||
  process.env.SUPABASE_DATABASE_URL;

async function viaPg() {
  const { default: pg } = await import('pg').catch(() => ({ default: null }));
  if (!pg || !dbUrl) return false;
  const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query(sql);
    console.log('Applied businesses migration via Postgres.');
    return true;
  } finally {
    await client.end();
  }
}

async function verify() {
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE,
    { auth: { persistSession: false } }
  );
  const { error } = await admin.from('businesses').select('id').limit(1);
  if (error) {
    console.error('Verify failed:', error.message);
    return false;
  }
  console.log('public.businesses is available.');
  return true;
}

if (await viaPg().catch((e) => {
  console.error('Postgres apply failed:', e.message);
  return false;
})) {
  await verify();
  process.exit(0);
}

console.log(
  [
    'No DATABASE_URL / SUPABASE_DB_URL available (or pg not installed).',
    'Run this SQL in the Supabase SQL Editor:',
    sqlPath,
    '',
    'Or set DATABASE_URL and: npm i -D pg && node scripts/apply-businesses-migration.mjs',
  ].join('\n')
);

const ok = await verify();
process.exit(ok ? 0 : 1);
