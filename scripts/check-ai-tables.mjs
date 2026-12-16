/**
 * Report which AI tables are reachable via the service role (no secrets printed).
 * Usage: node scripts/check-ai-tables.mjs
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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE;
const gemini = Boolean((process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || '').trim());

if (!url || !key) {
  console.error('Missing Supabase URL or service role key in .env');
  process.exit(1);
}

const ref = url.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1] ?? '(unknown)';
console.log(JSON.stringify({ projectRef: ref, geminiKeyConfigured: gemini }, null, 2));

const admin = createClient(url, key, { auth: { persistSession: false } });
const tables = [
  'ai_settings',
  'ai_plan_limits',
  'ai_tenant_settings',
  'ai_model_pricing',
  'ai_conversations',
  'ai_messages',
  'ai_usage_logs',
  'ai_knowledge_documents',
  'ai_knowledge_chunks',
];

for (const table of tables) {
  const { error } = await admin.from(table).select('*').limit(1);
  if (error) {
    const missing = /schema cache|does not exist|Could not find the table/i.test(error.message);
    console.log(`${table}: ${missing ? 'MISSING' : 'ERROR'} (${error.message.slice(0, 120)})`);
  } else {
    console.log(`${table}: OK`);
  }
}
