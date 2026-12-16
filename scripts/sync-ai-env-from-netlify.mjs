/**
 * Pull DATABASE_URL + GEMINI_API_KEY from Netlify into local .env (no secrets printed).
 * Usage: node scripts/sync-ai-env-from-netlify.mjs
 */
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');

function netlifyEnv(name) {
  // Prefer JSON when available; fall back to text (this CLI has no --plain).
  try {
    const jsonOut = execFileSync(
      'netlify',
      ['env:get', name, '--json', '--context', 'production'],
      {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        shell: true,
      }
    );
    const parsed = JSON.parse(String(jsonOut || '').trim());
    const value =
      typeof parsed === 'string'
        ? parsed
        : parsed?.value ?? parsed?.[name] ?? parsed?.data?.value ?? '';
    if (value) return String(value).trim().replace(/^["']|["']$/g, '');
  } catch {
    /* fall through */
  }

  const out = execFileSync('netlify', ['env:get', name, '--context', 'production'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  });
  const text = String(out || '')
    .replace(/^\uFEFF/, '')
    .trim();
  // Some CLI versions print "KEY=value" or just the value.
  const eq = text.indexOf('=');
  if (eq > 0 && text.slice(0, eq) === name) {
    return text.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  // Drop decorative CLI lines.
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('»') && !l.startsWith('$') && !/^USAGE$/i.test(l));
  return (lines[lines.length - 1] || '').replace(/^["']|["']$/g, '');
}

function upsertEnv(raw, key, value) {
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  if (re.test(raw)) return raw.replace(re, line);
  const needsNl = raw.length > 0 && !raw.endsWith('\n');
  return `${raw}${needsNl ? '\n' : ''}${line}\n`;
}

/** Drop orphan lines left by a previous broken write (values without KEY=). */
function scrubOrphans(raw) {
  const known = new Set([
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_SERVICE_ROLE',
    'DATABASE_URL',
    'GEMINI_API_KEY',
    'GOOGLE_GEMINI_API_KEY',
    'DIRECT_URL',
    'SUPABASE_DB_URL',
    'POSTGRES_URL',
    'SUPABASE_DATABASE_URL',
  ]);
  return raw
    .split(/\r?\n/)
    .filter((line) => {
      const t = line.trim();
      if (!t || t.startsWith('#')) return true;
      const i = t.indexOf('=');
      if (i <= 0) return false;
      const key = t.slice(0, i);
      return known.has(key) || key.startsWith('NEXT_PUBLIC_') || key.startsWith('SUPABASE_');
    })
    .join('\n');
}

const databaseUrl = netlifyEnv('DATABASE_URL');
const geminiKey = netlifyEnv('GEMINI_API_KEY');

if (!databaseUrl || !/^postgres/i.test(databaseUrl)) {
  console.error('DATABASE_URL from Netlify is missing or not a postgres URL');
  process.exit(1);
}
if (!geminiKey || geminiKey.length < 20) {
  console.error('GEMINI_API_KEY from Netlify is missing or too short');
  process.exit(1);
}

let raw = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
raw = scrubOrphans(raw);
raw = upsertEnv(raw, 'DATABASE_URL', databaseUrl);
raw = upsertEnv(raw, 'GEMINI_API_KEY', geminiKey);
if (!raw.endsWith('\n')) raw += '\n';
fs.writeFileSync(envPath, raw, 'utf8');

console.log(
  JSON.stringify(
    {
      ok: true,
      databaseUrlLength: databaseUrl.length,
      geminiKeyLength: geminiKey.length,
      startsPostgres: /^postgres/i.test(databaseUrl),
    },
    null,
    2
  )
);
