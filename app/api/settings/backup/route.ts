import { NextResponse } from 'next/server';
import { requireSystemAdmin } from '@/lib/system-access';
import { BACKUP_FILE_FORMATS, listBackupTables } from '@/lib/database-backup';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET() {
  const access = await requireSystemAdmin();
  if ('status' in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  try {
    const tables = await listBackupTables(access.admin);
    return NextResponse.json({
      tables,
      formats: BACKUP_FILE_FORMATS.map((format) => ({
        id: format,
        extension: `.${format}`,
        label: format === 'sql' ? 'SQL (.sql)' : 'JSON (.json)',
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load backup tables';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
