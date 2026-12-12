import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { requireSystemAdmin } from '@/lib/system-access';

const backupDir = () => process.env.BACKUP_DIR || path.join(process.cwd(), 'data', 'backups');
const SOURCES = ['inventory.json', 'assets.json', 'operations.json', 'change-log.json'];

export async function GET() {
  const access = await requireSystemAdmin();
  if ('status' in access) return NextResponse.json({ error: access.error }, { status: access.status });
  try {
    const dir = backupDir();
    const rows = fs.existsSync(dir)
      ? fs.readdirSync(dir)
          .filter((name) => name.endsWith('.zip') || name.endsWith('.dfbak'))
          .map((name) => {
            const stat = fs.statSync(path.join(dir, name));
            return { name, size: stat.size, created_at: stat.mtime.toISOString(), status: 'local', backup_type: 'legacy' };
          })
      : [];
    const { data: managed, error: managedError } = await access.admin
      .from('system_backups')
      .select('backup_name, backup_size, created_at, status, backup_type')
      .order('created_at', { ascending: false })
      .limit(100);
    if (managedError) throw managedError;
    const known = new Set(rows.map((row) => row.name));
    for (const backup of managed ?? []) {
      if (known.has(backup.backup_name)) continue;
      rows.push({ name: backup.backup_name, size: Number(backup.backup_size), created_at: backup.created_at, status: backup.status, backup_type: backup.backup_type });
    }
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return NextResponse.json(rows);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not list local snapshots.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST() {
  const access = await requireSystemAdmin();
  if ('status' in access) return NextResponse.json({ error: access.error }, { status: access.status });
  try {
    const dir = backupDir();
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const name = `inventory-backup-${stamp}.zip`;
    const zip = new JSZip();
    let files = 0;
    for (const file of SOURCES) {
      const full = path.join(process.cwd(), 'data', file);
      if (fs.existsSync(full)) {
        zip.file(file, fs.readFileSync(full));
        files += 1;
      }
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    fs.writeFileSync(path.join(dir, name), buffer);
    return NextResponse.json(
      { name, size: buffer.length, created_at: new Date().toISOString(), files },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create local snapshot.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
