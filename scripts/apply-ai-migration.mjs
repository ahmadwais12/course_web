/**
 * Apply AI Assistant migration via Postgres if DATABASE_URL / SUPABASE_DB_URL is set.
 * Usage: node scripts/apply-ai-migration.mjs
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

const sqlPath = path.join(root, 'supabase', 'migrations', '20261105_ai_assistant.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.SUPABASE_DB_URL ||
  process.env.POSTGRES_URL ||
  process.env.DIRECT_URL ||
  process.env.SUPABASE_DATABASE_URL;

function projectRefFromUrl(url) {
  const m = String(url || '').match(/https:\/\/([a-z0-9]+)\.supabase\.co/i);
  return m?.[1] || null;
}

/** Try DATABASE_URL first; then pooler URLs using the DB password / service role (best-effort). */
function candidateDbUrls() {
  const urls = [];
  if (dbUrl) urls.push(dbUrl);
  const ref = projectRefFromUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const password = process.env.SUPABASE_DB_PASSWORD || process.env.POSTGRES_PASSWORD;
  const region = process.env.SUPABASE_REGION;
  if (ref && password) {
    const encoded = encodeURIComponent(password);
    if (region) {
      urls.push(
        `postgresql://postgres.${ref}:${encoded}@aws-0-${region}.pooler.supabase.com:6543/postgres`
      );
    }
    urls.push(`postgresql://postgres:${encoded}@db.${ref}.supabase.co:5432/postgres`);
  }
  return [...new Set(urls)];
}

async function viaPg() {
  const { default: pg } = await import('pg').catch(() => ({ default: null }));
  if (!pg) {
    console.error('pg package is not installed. Run: npm i -D pg');
    return false;
  }
  const urls = candidateDbUrls();
  if (!urls.length) return false;

  let lastError = null;
  for (const connectionString of urls) {
    const client = new pg.Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    });
    try {
      await client.connect();
      await client.query(sql);
      console.log('Applied AI Assistant migration via Postgres.');
      await client.end().catch(() => undefined);
      return true;
    } catch (e) {
      lastError = e;
      await client.end().catch(() => undefined);
    }
  }
  if (lastError) console.error('Postgres apply failed:', lastError.message);
  return false;
}

async function verify() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or service role key.');
    return false;
  }
  const admin = createClient(url, key, { auth: { persistSession: false } });
  const checks = ['ai_settings', 'ai_conversations', 'ai_messages', 'ai_usage_logs'];
  for (const table of checks) {
    const { error } = await admin.from(table).select('*').limit(1);
    if (error) {
      console.error(`Verify failed for ${table}:`, error.message);
      return false;
    }
    console.log(`public.${table} is available.`);
  }
  return true;
}

if (
  await viaPg().catch((e) => {
    console.error('Postgres apply failed:', e.message);
    return false;
  })
) {
  const ok = await verify();
  process.exit(ok ? 0 : 1);
} else {
  console.error(
    'No DATABASE_URL / SUPABASE_DB_URL available (or pg not installed).\n' +
      'Open the Supabase SQL Editor and run:\n' +
      '  supabase/migrations/20261105_ai_assistant.sql'
  );
  const ok = await verify();
  process.exit(ok ? 0 : 1);
}
