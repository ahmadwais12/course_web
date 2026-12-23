import 'server-only';

import type { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const BACKUP_FORMAT = 'pouyan-db-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_FILE_FORMATS = ['json', 'sql'] as const;
const TABLE_NAME_RE = /^[a-z][a-z0-9_]*$/;
const COLUMN_NAME_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const PAGE_SIZE = 1000;
const WRITE_CHUNK = 200;
const SQL_INSERT_CHUNK = 50;

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

export type BackupScope = 'full' | 'custom';
export type ImportMode = 'merge' | 'replace';
export type BackupFileFormat = (typeof BACKUP_FILE_FORMATS)[number];

export type BackupTableInfo = {
  name: string;
  primaryKey: string[];
};

export type DatabaseBackupFile = {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  createdAt: string;
  scope: BackupScope;
  tables: Record<string, Record<string, unknown>[]>;
};

export type ImportTableResult = {
  table: string;
  rows: number;
  status: 'imported' | 'skipped' | 'failed';
  error?: string;
};

type OpenApiSchema = {
  definitions?: Record<string, { properties?: Record<string, { description?: string }> }>;
  components?: {
    schemas?: Record<string, { properties?: Record<string, { description?: string }> }>;
  };
};

function serviceConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE;
  if (!url || !key) {
    throw new Error('Missing server-only Supabase service role configuration');
  }
  return { url: url.replace(/\/$/, ''), key };
}

export function isSafeTableName(name: string) {
  return TABLE_NAME_RE.test(name);
}

async function loadOpenApi(): Promise<OpenApiSchema | null> {
  try {
    const { url, key } = serviceConfig();
    const res = await fetch(`${url}/rest/v1/`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/openapi+json',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as OpenApiSchema;
  } catch {
    return null;
  }
}

function schemaMap(spec: OpenApiSchema | null) {
  return spec?.definitions ?? spec?.components?.schemas ?? {};
}

function primaryKeyFromSchema(properties: Record<string, { description?: string }> | undefined) {
  if (!properties) return [] as string[];
  return Object.entries(properties)
    .filter(([, meta]) => String(meta?.description || '').includes('<pk/>'))
    .map(([name]) => name);
}

async function tablesFromRegistry(admin: AdminClient) {
  const { data, error } = await admin
    .from('backup_table_registry')
    .select('table_name')
    .eq('enabled', true)
    .order('table_name');
  if (error || !data) return [] as string[];
  return data
    .map((row) => String(row.table_name || ''))
    .filter((name) => isSafeTableName(name));
}

export async function listBackupTables(admin: AdminClient): Promise<BackupTableInfo[]> {
  const spec = await loadOpenApi();
  const schemas = schemaMap(spec);
  const fromApi = Object.keys(schemas).filter((name) => isSafeTableName(name));
  const fromRegistry = fromApi.length ? [] : await tablesFromRegistry(admin);
  const names = [...new Set(fromApi.length ? fromApi : fromRegistry)].sort((a, b) =>
    a.localeCompare(b)
  );

  return names.map((name) => {
    const properties = schemas[name]?.properties;
    const primaryKey = primaryKeyFromSchema(properties);
    return {
      name,
      primaryKey: primaryKey.length ? primaryKey : properties?.id ? ['id'] : [],
    };
  });
}

async function loadDependencies(admin: AdminClient) {
  const parents = new Map<string, string[]>();
  const { data, error } = await admin.rpc('backup_table_dependencies');
  if (error || !data) return parents;
  for (const row of data as Array<{ child_table?: string; parent_table?: string }>) {
    const child = String(row.child_table || '');
    const parent = String(row.parent_table || '');
    if (!isSafeTableName(child) || !isSafeTableName(parent) || child === parent) continue;
    parents.set(child, [...(parents.get(child) ?? []), parent]);
  }
  return parents;
}

export function orderTables(names: string[], parents: Map<string, string[]>, reverse = false) {
  const remaining = new Set(names);
  const ordered: string[] = [];
  while (remaining.size) {
    const ready = [...remaining].filter((name) =>
      (parents.get(name) ?? []).every((parent) => !remaining.has(parent) || parent === name)
    );
    const batch = (ready.length ? ready : [...remaining]).sort((a, b) => a.localeCompare(b));
    for (const name of batch) {
      remaining.delete(name);
      ordered.push(name);
    }
  }
  return reverse ? ordered.reverse() : ordered;
}

async function fetchTableRows(
  admin: AdminClient,
  table: string,
  primaryKey: string[]
): Promise<Record<string, unknown>[]> {
  const rows: Record<string, unknown>[] = [];
  let from = 0;
  for (;;) {
    let query = admin.from(table).select('*').range(from, from + PAGE_SIZE - 1);
    if (primaryKey[0]) query = query.order(primaryKey[0], { ascending: true });
    const { data, error } = await query;
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = (data ?? []) as Record<string, unknown>[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return rows;
}

export async function resolveExportTables(
  admin: AdminClient,
  scope: BackupScope,
  requested: string[]
) {
  const catalog = await listBackupTables(admin);
  const allowed = new Map(catalog.map((table) => [table.name, table]));
  if (scope === 'full') return catalog;

  const unique = [...new Set(requested.filter((name) => typeof name === 'string'))];
  if (unique.length === 0) {
    throw new Error('Select at least one table for a custom backup.');
  }
  const unknown = unique.filter((name) => !allowed.has(name));
  if (unknown.length) {
    throw new Error(`Unknown tables: ${unknown.join(', ')}`);
  }
  return unique.map((name) => allowed.get(name)!);
}

export async function exportDatabaseBackup(
  admin: AdminClient,
  scope: BackupScope,
  requested: string[]
): Promise<DatabaseBackupFile> {
  const tables = await resolveExportTables(admin, scope, requested);
  const parents = await loadDependencies(admin);
  const ordered = orderTables(
    tables.map((table) => table.name),
    parents
  );
  const byName = new Map(tables.map((table) => [table.name, table]));
  const payload: Record<string, Record<string, unknown>[]> = {};

  for (const name of ordered) {
    const meta = byName.get(name);
    if (!meta) continue;
    payload[name] = await fetchTableRows(admin, name, meta.primaryKey);
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    scope,
    tables: payload,
  };
}

function asBackupFile(input: unknown): DatabaseBackupFile {
  if (!input || typeof input !== 'object') {
    throw new Error('Backup file must be a JSON object.');
  }
  const raw = input as Partial<DatabaseBackupFile>;
  if (raw.format !== BACKUP_FORMAT) {
    throw new Error('This file is not a Pouyan database backup.');
  }
  if (!raw.tables || typeof raw.tables !== 'object' || Array.isArray(raw.tables)) {
    throw new Error('Backup file is missing table data.');
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    scope: raw.scope === 'custom' ? 'custom' : 'full',
    tables: raw.tables,
  };
}

async function deleteAllRows(admin: AdminClient, table: string, primaryKey: string[]) {
  const column = primaryKey[0];
  if (!column) {
    throw new Error(`${table}: cannot replace a table without a primary key.`);
  }
  const { error } = await admin.from(table).delete().not(column, 'is', null);
  if (error) throw new Error(`${table}: ${error.message}`);
}

async function writeRows(
  admin: AdminClient,
  table: string,
  rows: Record<string, unknown>[],
  primaryKey: string[],
  mode: ImportMode
) {
  if (rows.length === 0) return;
  for (let i = 0; i < rows.length; i += WRITE_CHUNK) {
    const chunk = rows.slice(i, i + WRITE_CHUNK);
    if (mode === 'merge' && primaryKey.length) {
      const { error } = await admin.from(table).upsert(chunk, {
        onConflict: primaryKey.join(','),
      });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await admin.from(table).insert(chunk);
      if (error) throw new Error(error.message);
    }
  }
}

export async function importDatabaseBackup(
  admin: AdminClient,
  input: unknown,
  mode: ImportMode
) {
  const backup = asBackupFile(input);
  const catalog = await listBackupTables(admin);
  const allowed = new Map(catalog.map((table) => [table.name, table]));
  const requested = Object.keys(backup.tables).filter((name) => isSafeTableName(name));
  const unknown = requested.filter((name) => !allowed.has(name));
  const parents = await loadDependencies(admin);
  const selected = requested.filter((name) => allowed.has(name));
  const results: ImportTableResult[] = unknown.map((table) => ({
    table,
    rows: 0,
    status: 'skipped',
    error: 'Table is not in the current database.',
  }));

  if (mode === 'replace') {
    for (const name of orderTables(selected, parents, true)) {
      const rows = backup.tables[name];
      if (!Array.isArray(rows)) continue;
      try {
        await deleteAllRows(admin, name, allowed.get(name)?.primaryKey ?? []);
      } catch (error) {
        results.push({
          table: name,
          rows: 0,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Could not clear table',
        });
      }
    }
  }

  const pending = orderTables(selected, parents);
  const failed = new Set(results.filter((row) => row.status === 'failed').map((row) => row.table));

  for (let pass = 0; pass < 3 && pending.length; pass += 1) {
    const retry: string[] = [];
    for (const name of pending) {
      if (failed.has(name) && mode === 'replace') continue;
      const rows = backup.tables[name];
      if (!Array.isArray(rows)) {
        results.push({ table: name, rows: 0, status: 'skipped', error: 'Invalid table rows.' });
        continue;
      }
      const cleanRows = rows.filter(
        (row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object' && !Array.isArray(row)
      );
      try {
        await writeRows(
          admin,
          name,
          cleanRows,
          allowed.get(name)?.primaryKey ?? [],
          mode
        );
        results.push({ table: name, rows: cleanRows.length, status: 'imported' });
      } catch (error) {
        if (pass < 2) {
          retry.push(name);
        } else {
          results.push({
            table: name,
            rows: cleanRows.length,
            status: 'failed',
            error: error instanceof Error ? error.message : 'Import failed',
          });
        }
      }
    }
    pending.splice(0, pending.length, ...retry);
  }

  return {
    mode,
    imported: results.filter((row) => row.status === 'imported').length,
    failed: results.filter((row) => row.status === 'failed').length,
    skipped: results.filter((row) => row.status === 'skipped').length,
    results,
  };
}

export function isBackupFileFormat(value: unknown): value is BackupFileFormat {
  return value === 'json' || value === 'sql';
}

export function backupFileName(scope: BackupScope, format: BackupFileFormat = 'json') {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `pouyan-${scope}-backup-${stamp}.${format}`;
}

function quoteIdent(name: string) {
  if (!COLUMN_NAME_RE.test(name) && !TABLE_NAME_RE.test(name)) {
    throw new Error(`Unsafe identifier: ${name}`);
  }
  return `"${name.replace(/"/g, '""')}"`;
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'bigint') return String(value);
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return `'${text.replace(/'/g, "''")}'`;
}

export function serializeSqlBackup(backup: DatabaseBackupFile) {
  const lines = [
    `-- ${BACKUP_FORMAT}`,
    `-- format: sql`,
    `-- version: ${BACKUP_VERSION}`,
    `-- scope: ${backup.scope}`,
    `-- createdAt: ${backup.createdAt}`,
    'BEGIN;',
    '',
  ];

  for (const [table, rows] of Object.entries(backup.tables)) {
    if (!isSafeTableName(table)) continue;
    lines.push(`-- table: ${table} (${rows.length} row(s))`);
    if (!rows.length) {
      lines.push('');
      continue;
    }
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))].filter((name) =>
      COLUMN_NAME_RE.test(name)
    );
    if (!columns.length) continue;
    const columnSql = columns.map(quoteIdent).join(', ');
    for (let i = 0; i < rows.length; i += SQL_INSERT_CHUNK) {
      const chunk = rows.slice(i, i + SQL_INSERT_CHUNK);
      const values = chunk
        .map((row) => `(${columns.map((column) => sqlLiteral(row[column])).join(', ')})`)
        .join(',\n  ');
      lines.push(`INSERT INTO public.${quoteIdent(table)} (${columnSql}) VALUES`);
      lines.push(`  ${values};`);
    }
    lines.push('');
  }

  lines.push('COMMIT;');
  lines.push('');
  return lines.join('\n');
}

function splitSqlStatements(sql: string) {
  const statements: string[] = [];
  let current = '';
  let inString = false;
  for (let i = 0; i < sql.length; i += 1) {
    const char = sql[i];
    const next = sql[i + 1];
    if (!inString && char === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i += 1;
      current += '\n';
      continue;
    }
    if (char === "'") {
      current += char;
      if (inString && next === "'") {
        current += next;
        i += 1;
      } else {
        inString = !inString;
      }
      continue;
    }
    if (!inString && char === ';') {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = '';
      continue;
    }
    current += char;
  }
  const trailing = current.trim();
  if (trailing) statements.push(trailing);
  return statements;
}

function parseSqlValue(raw: string): unknown {
  const value = raw.trim();
  if (!value || /^null$/i.test(value)) return null;
  if (/^true$/i.test(value)) return true;
  if (/^false$/i.test(value)) return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith("'") && value.endsWith("'")) {
    const text = value.slice(1, -1).replace(/''/g, "'");
    if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
      try {
        return JSON.parse(text) as unknown;
      } catch {
        return text;
      }
    }
    return text;
  }
  throw new Error(`Unsupported SQL value: ${value.slice(0, 40)}`);
}

function splitSqlTuple(inner: string) {
  const values: string[] = [];
  let current = '';
  let inString = false;
  let depth = 0;
  for (let i = 0; i < inner.length; i += 1) {
    const char = inner[i];
    const next = inner[i + 1];
    if (char === "'") {
      current += char;
      if (inString && next === "'") {
        current += next;
        i += 1;
      } else {
        inString = !inString;
      }
      continue;
    }
    if (!inString && (char === '(' || char === '[' || char === '{')) depth += 1;
    if (!inString && (char === ')' || char === ']' || char === '}')) depth -= 1;
    if (!inString && depth === 0 && char === ',') {
      values.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) values.push(current.trim());
  return values;
}

function parseInsertStatement(statement: string) {
  const match = statement.match(
    /^INSERT\s+INTO\s+(?:public\.)?(?:"([a-z][a-z0-9_]*)"|([a-z][a-z0-9_]*))\s*\(([\s\S]+?)\)\s*VALUES\s*([\s\S]+)$/i
  );
  if (!match) return null;
  const table = (match[1] || match[2] || '').toLowerCase();
  if (!isSafeTableName(table)) {
    throw new Error(`Unsafe table name in SQL backup: ${table}`);
  }
  const columns = match[3]
    .split(',')
    .map((part) => part.trim().replace(/^"|"$/g, ''))
    .filter(Boolean);
  if (!columns.length || columns.some((name) => !COLUMN_NAME_RE.test(name))) {
    throw new Error(`Invalid column list for table ${table}`);
  }

  const valuesSql = match[4].trim();
  const rows: Record<string, unknown>[] = [];
  let i = 0;
  while (i < valuesSql.length) {
    while (i < valuesSql.length && /[\s,]/.test(valuesSql[i])) i += 1;
    if (i >= valuesSql.length) break;
    if (valuesSql[i] !== '(') {
      throw new Error(`Could not parse SQL values for table ${table}`);
    }
    let depth = 0;
    let inString = false;
    const start = i;
    for (; i < valuesSql.length; i += 1) {
      const char = valuesSql[i];
      const next = valuesSql[i + 1];
      if (char === "'") {
        if (inString && next === "'") {
          i += 1;
        } else {
          inString = !inString;
        }
        continue;
      }
      if (inString) continue;
      if (char === '(') depth += 1;
      if (char === ')') {
        depth -= 1;
        if (depth === 0) {
          i += 1;
          break;
        }
      }
    }
    const tuple = valuesSql.slice(start + 1, i - 1);
    const parts = splitSqlTuple(tuple);
    if (parts.length !== columns.length) {
      throw new Error(`Column count mismatch in SQL backup for table ${table}`);
    }
    const row: Record<string, unknown> = {};
    columns.forEach((column, index) => {
      row[column] = parseSqlValue(parts[index]);
    });
    rows.push(row);
  }

  return { table, rows };
}

export function parseSqlBackup(sql: string): DatabaseBackupFile {
  if (!sql.includes(BACKUP_FORMAT) && !/INSERT\s+INTO/i.test(sql)) {
    throw new Error('This SQL file is not a Pouyan database backup.');
  }
  const tables: Record<string, Record<string, unknown>[]> = {};
  let scope: BackupScope = 'full';
  let createdAt = new Date().toISOString();
  const scopeMatch = sql.match(/^--\s*scope:\s*(full|custom)\s*$/im);
  const createdMatch = sql.match(/^--\s*createdAt:\s*(.+)\s*$/im);
  if (scopeMatch?.[1] === 'custom') scope = 'custom';
  if (createdMatch?.[1]) createdAt = createdMatch[1].trim();

  for (const statement of splitSqlStatements(sql)) {
    if (/^(BEGIN|COMMIT|START\s+TRANSACTION)$/i.test(statement)) continue;
    const parsed = parseInsertStatement(statement);
    if (!parsed) {
      throw new Error('SQL backup may only contain INSERT statements from a Pouyan backup.');
    }
    tables[parsed.table] = [...(tables[parsed.table] ?? []), ...parsed.rows];
  }

  if (!Object.keys(tables).length) {
    throw new Error('SQL backup does not contain any table rows.');
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt,
    scope,
    tables,
  };
}

export function parseBackupUpload(filename: string, text: string): DatabaseBackupFile {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.sql') || /^\s*--\s*pouyan-db-backup/i.test(text) || /^\s*(BEGIN;|--)/i.test(text)) {
    return parseSqlBackup(text);
  }
  try {
    return asBackupFile(JSON.parse(text) as unknown);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Backup file is not valid JSON or SQL.');
    }
    throw error;
  }
}
