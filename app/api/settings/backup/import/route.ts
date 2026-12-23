import { NextResponse } from 'next/server';
import { requireSystemAdmin } from '@/lib/system-access';
import { importDatabaseBackup, parseBackupUpload, type ImportMode } from '@/lib/database-backup';

export const runtime = 'nodejs';
export const maxDuration = 300;

async function readBackupPayload(request: Request) {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    const file = form.get('file');
    const mode = String(form.get('mode') || 'merge') === 'replace' ? 'replace' : 'merge';
    if (!(file instanceof File)) {
      throw new Error('Choose a backup JSON or SQL file to import.');
    }
    const text = await file.text();
    return { payload: parseBackupUpload(file.name, text), mode: mode as ImportMode };
  }

  const body = (await request.json()) as { backup?: unknown; mode?: string; filename?: string };
  const payload =
    typeof body.backup === 'string'
      ? parseBackupUpload(body.filename || 'backup.json', body.backup)
      : body.backup ?? body;
  return {
    payload,
    mode: (body.mode === 'replace' ? 'replace' : 'merge') as ImportMode,
  };
}

export async function POST(request: Request) {
  const access = await requireSystemAdmin();
  if ('status' in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  try {
    const { payload, mode } = await readBackupPayload(request);
    const summary = await importDatabaseBackup(access.admin, payload, mode);
    return NextResponse.json(summary);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to import backup';
    const status = /choose a backup|not a pouyan|missing table|json|sql|insert/i.test(message) ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
