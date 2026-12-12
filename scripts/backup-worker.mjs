#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import { createCipheriv, createHash, randomBytes, scrypt as scryptCb } from 'node:crypto';
import { promisify } from 'node:util';
import { spawn } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const scrypt = promisify(scryptCb);
const required = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'DATABASE_URL', 'BACKUP_DIR', 'BACKUP_ENCRYPTION_PASSPHRASE'];
for (const name of required) if (!process.env[name]) throw new Error(`Missing worker environment variable: ${name}`);

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const backupDir = path.resolve(process.env.BACKUP_DIR);
const pollMs = Math.max(1000, Number(process.env.BACKUP_POLL_MS || 5000));
const pageSize = 100;

function sha256File(file) {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(file);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'], ...options });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.once('error', reject);
    child.once('close', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited ${code}: ${stderr.slice(-4000)}`)));
  });
}

async function recordLog(jobId, operation, status, message, details = {}) {
  const { error } = await supabase.from('backup_logs').insert({ job_id: jobId, operation, status, message, details });
  if (error) console.error('backup_logs insert failed:', error.message);
}

async function listBucketFiles(bucket, prefix = '') {
  const files = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: pageSize, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw new Error(`Could not list ${bucket}/${prefix}: ${error.message}`);
    if (!data?.length) break;
    for (const item of data) {
      if (item.id) files.push({ path: prefix ? `${prefix}/${item.name}` : item.name, metadata: item.metadata || {} });
      else files.push(...await listBucketFiles(bucket, prefix ? `${prefix}/${item.name}` : item.name));
    }
    if (data.length < pageSize) break;
  }
  return files;
}

async function downloadStorageFile(bucket, objectPath, destination) {
  const url = new URL(`/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath.split('/').map(encodeURIComponent).join('/')}`, process.env.NEXT_PUBLIC_SUPABASE_URL);
  const response = await fetch(url, { headers: { Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, apikey: process.env.SUPABASE_SERVICE_ROLE_KEY } });
  if (!response.ok || !response.body) throw new Error(`Download ${bucket}/${objectPath} failed (${response.status}).`);
  await mkdir(path.dirname(destination), { recursive: true });
  await pipeline(response.body, createWriteStream(destination));
}

async function encryptArchive(source, destination) {
  const salt = randomBytes(16);
  const nonce = randomBytes(12);
  const key = await scrypt(process.env.BACKUP_ENCRYPTION_PASSPHRASE, salt, 32, { N: 1 << 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  await writeFile(destination, Buffer.concat([Buffer.from('DFBAK1'), salt, nonce]), { flag: 'wx' });
  await pipeline(createReadStream(source), cipher, createWriteStream(destination, { flags: 'a' }));
  await writeFile(destination, cipher.getAuthTag(), { flag: 'a' });
}

async function executeJob(job) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'dreamflow-backup-'));
  const backupId = job.id;
  let finalPath;
  let committed = false;
  try {
    const scope = job.requested_scope || {};
    const tables = [...new Set(scope.tables || [])];
    const buckets = scope.includeStorage === true ? [...new Set(scope.buckets || [])] : [];
    if (!tables.length) throw new Error('The job contains no approved database tables.');
    if (tables.some((name) => !/^[a-z][a-z0-9_]*$/.test(name))) throw new Error('Job contains an invalid table name.');

    const { data: registered, error: registryError } = await supabase.from('backup_table_registry').select('table_name').eq('enabled', true).in('table_name', tables);
    if (registryError) throw new Error(registryError.message);
    if (new Set((registered || []).map((row) => row.table_name)).size !== tables.length) throw new Error('Job contains a table that is no longer approved.');

    const { data: bucketRegistry, error: bucketRegistryError } = await supabase.from('backup_bucket_registry').select('bucket_name').eq('enabled', true).in('bucket_name', buckets);
    if (bucketRegistryError) throw new Error(bucketRegistryError.message);
    if (new Set((bucketRegistry || []).map((row) => row.bucket_name)).size !== buckets.length) throw new Error('Job contains a bucket that is no longer approved.');
    const { error: backupCreateError } = await supabase.from('system_backups').insert({
      id: backupId,
      backup_name: `pending-${backupId}`,
      backup_type: job.job_type,
      backup_path: `pending/${backupId}`,
      status: 'running',
      created_by: job.created_by,
      tenant_id: job.tenant_id,
      job_id: job.id,
      manifest: { backupId, status: 'running' },
    });
    if (backupCreateError) throw new Error(backupCreateError.message);

    const dataDir = path.join(temp, 'archive');
    const dbDir = path.join(dataDir, 'database');
    const storageDir = path.join(dataDir, 'storage');
    const checksumDir = path.join(dataDir, 'checksums');
    await Promise.all([mkdir(dbDir, { recursive: true }), mkdir(storageDir, { recursive: true }), mkdir(checksumDir, { recursive: true })]);
    const dumpPath = path.join(dbDir, 'database.dump');
    const dumpArgs = ['--format=custom', '--no-owner', '--no-privileges', '--schema=public', '--file', dumpPath];
    for (const table of tables) dumpArgs.push('--table', `public.${table}`);
    dumpArgs.push(process.env.DATABASE_URL);
    await recordLog(job.id, 'database_export', 'info', `Exporting ${tables.length} approved table(s).`);
    await run(process.env.PG_DUMP_BIN || 'pg_dump', dumpArgs);

    const manifest = {
      formatVersion: 1,
      backupId: job.id,
      backupType: job.job_type,
      application: 'DreamFlow',
      createdAt: new Date().toISOString(),
      database: { schema: 'public', tables: tables.map((table) => ({ name: table, recordCount: null })) },
      storage: { buckets: [], files: [] },
      encryption: { algorithm: 'AES-256-GCM', kdf: 'scrypt', envelope: 'DFBAK1' },
      status: 'complete',
      notes: ['Record counts are not emitted by pg_dump.', 'Auth service data is not included.'],
    };
    await writeFile(path.join(dbDir, 'schema_version.json'), JSON.stringify({ formatVersion: 1, schema: 'public' }, null, 2));

    let completedFiles = 0;
    const failedFiles = [];
    for (const bucket of buckets) {
      const objects = await listBucketFiles(bucket);
      manifest.storage.buckets.push({ name: bucket, fileCount: objects.length });
      for (const object of objects) {
        if (object.path.split('/').some((part) => part === '.' || part === '..' || part === '')) {
          failedFiles.push({ bucket, path: object.path, error: 'Unsafe object path.' });
          continue;
        }
        const destination = path.join(storageDir, bucket, ...object.path.split('/'));
        let lastError;
        for (let attempt = 1; attempt <= 3; attempt += 1) {
          try { await downloadStorageFile(bucket, object.path, destination); lastError = null; break; }
          catch (error) { lastError = error; if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 500)); }
        }
        if (lastError) {
          failedFiles.push({ bucket, path: object.path, error: String(lastError) });
          continue;
        }
        const fileStat = await stat(destination);
        manifest.storage.files.push({ bucket, path: object.path, size: fileStat.size, contentType: object.metadata.mimetype || null, checksum: await sha256File(destination) });
        completedFiles += 1;
        const { error: storageRowError } = await supabase.from('backup_storage_files').upsert({ backup_id: backupId, bucket_name: bucket, file_path: object.path, file_size: fileStat.size, content_type: object.metadata.mimetype || null, checksum: manifest.storage.files.at(-1).checksum }, { onConflict: 'backup_id,bucket_name,file_path' });
        if (storageRowError) throw new Error(storageRowError.message);
      }
    }
    if (failedFiles.length) {
      await recordLog(job.id, 'storage_download', 'error', `${failedFiles.length} file(s) failed; archive rejected.`, { failedFiles });
      throw new Error(`${failedFiles.length} storage file(s) failed. Job not marked successful.`);
    }

    const checksums = {};
    for (const table of tables) {
      const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
      if (error || count === null) throw new Error(`Could not count table ${table}: ${error?.message || 'count unavailable'}`);
      manifest.database.tables.find((entry) => entry.name === table).recordCount = count;
      const { error: tableInsertError } = await supabase.from('backup_tables').upsert({ backup_id: backupId, table_name: table, record_count: count ?? 0 }, { onConflict: 'backup_id,table_name' });
      if (tableInsertError) throw new Error(tableInsertError.message);
    }
    for (const file of [dumpPath, ...manifest.storage.files.map((entry) => path.join(storageDir, entry.bucket, ...entry.path.split('/')))]) {
      checksums[path.relative(dataDir, file).replaceAll(path.sep, '/')] = await sha256File(file);
    }
    await writeFile(path.join(checksumDir, 'sha256.json'), JSON.stringify(checksums, null, 2));
    await writeFile(path.join(dataDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    const zipPath = path.join(temp, `${job.job_type}_backup_${new Date().toISOString().slice(0, 10)}.zip`);
    await run(process.env.ZIP_BIN || 'zip', ['-qr', zipPath, '.'], { cwd: dataDir });
    const encryptedPath = `${zipPath}.dfbak`;
    await encryptArchive(zipPath, encryptedPath);

    await mkdir(backupDir, { recursive: true });
    const backupName = `${job.job_type}_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.dfbak`;
    finalPath = path.join(backupDir, backupName);
    const { size } = await stat(encryptedPath);
    await pipeline(createReadStream(encryptedPath), createWriteStream(finalPath, { flags: 'wx' }));
    const checksum = await sha256File(finalPath);
    const { error: updateBackupError } = await supabase.from('system_backups').update({
      backup_name: backupName,
      backup_path: backupName,
      backup_size: size,
      status: 'verified',
      checksum_sha256: checksum,
      manifest,
      created_by: job.created_by,
      tenant_id: job.tenant_id,
      completed_at: new Date().toISOString(),
    }).eq('id', backupId);
    if (updateBackupError) throw new Error(updateBackupError.message);
    const { error: updateError } = await supabase.from('backup_jobs').update({ status: 'completed', progress: { phase: 'verified', tables: tables.length, files: completedFiles }, completed_at: new Date().toISOString() }).eq('id', job.id);
    if (updateError) throw new Error(updateError.message);
    await recordLog(job.id, 'verification', 'success', 'Archive encrypted and SHA-256 verified.', { backupId, checksum, size });
    committed = true;
  } finally {
    if (!committed && finalPath) await rm(finalPath, { force: true });
    await rm(temp, { recursive: true, force: true });
  }
}

async function claimOne() {
  const { data: queued, error } = await supabase.from('backup_jobs').select('*').eq('status', 'queued').in('job_type', ['full', 'custom']).order('created_at').limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  if (!queued) return null;
  const { data: claimed, error: claimError } = await supabase.from('backup_jobs').update({ status: 'running', started_at: new Date().toISOString(), progress: { phase: 'starting' } }).eq('id', queued.id).eq('status', 'queued').select('*').maybeSingle();
  if (claimError) throw new Error(claimError.message);
  return claimed;
}

await mkdir(backupDir, { recursive: true });
console.log(`DreamFlow backup worker polling every ${pollMs}ms; archive directory: ${backupDir}`);
while (true) {
  try {
    const job = await claimOne();
    if (!job) {
      await new Promise((resolve) => setTimeout(resolve, pollMs));
      continue;
    }
    if (!job.id) continue;
    try { await executeJob(job); }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await supabase.from('system_backups').update({ status: 'failed', error_message: message.slice(0, 4000), completed_at: new Date().toISOString() }).eq('id', job.id);
      await supabase.from('backup_jobs').update({ status: 'failed', error_message: message.slice(0, 4000), completed_at: new Date().toISOString() }).eq('id', job.id);
      await recordLog(job.id, 'backup', 'error', message.slice(0, 4000));
      console.error(`Backup job ${job.id} failed:`, message);
    }
  } catch (error) {
    console.error('Worker loop error:', error);
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }
}
