import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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

const db =
  process.env.DATABASE_URL ||
  process.env.SUPABASE_DB_URL ||
  process.env.POSTGRES_URL ||
  process.env.DIRECT_URL ||
  process.env.SUPABASE_DATABASE_URL ||
  '';

const keys = fs
  .readFileSync(path.join(root, '.env'), 'utf8')
  .split(/\r?\n/)
  .filter((l) => /^[A-Za-z0-9_]+=/.test(l))
  .map((l) => l.split('=', 1)[0]);

console.log(
  JSON.stringify(
    {
      envKeys: keys,
      databaseUrlLength: db.length,
      startsPostgres: /^postgres/i.test(db),
      hasWhitespace: /\s/.test(db),
      geminiLength: (process.env.GEMINI_API_KEY || '').length,
    },
    null,
    2
  )
);

try {
  const pg = await import('pg');
  console.log('pgLoaded', Boolean(pg.default));
} catch (e) {
  console.log('pgLoaded', false, e.message);
}
