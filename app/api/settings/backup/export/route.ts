import { NextResponse } from 'next/server';
import { requireSystemAdmin } from '@/lib/system-access';
import {
  backupFileName,
  exportDatabaseBackup,
  isBackupFileFormat,
  serializeSqlBackup,
  type BackupFileFormat,
  type BackupScope,
} from '@/lib/database-backup';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request: Request) {
  const access = await requireSystemAdmin();
  if ('status' in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      scope?: BackupScope;
      tables?: string[];
      format?: BackupFileFormat;
    };
    const scope: BackupScope = body.scope === 'custom' ? 'custom' : 'full';
    const format: BackupFileFormat = isBackupFileFormat(body.format) ? body.format : 'json';
    const backup = await exportDatabaseBackup(
      access.admin,
      scope,
      Array.isArray(body.tables) ? body.tables : []
    );
    const filename = backupFileName(scope, format);
    const payload = format === 'sql' ? serializeSqlBackup(backup) : JSON.stringify(backup);
    return new NextResponse(payload, {
      status: 200,
      headers: {
        'Content-Type': format === 'sql' ? 'application/sql; charset=utf-8' : 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create backup';
    const status = /select at least one table|unknown tables/i.test(message) ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
