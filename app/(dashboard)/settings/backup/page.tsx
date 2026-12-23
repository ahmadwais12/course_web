'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  ConfirmDialog,
  Dropdown,
  ErrorBanner,
  MultiSelectField,
  PageHeader,
  PageSkeleton,
  PortButton,
  SectionPanel,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useModulePermissions } from '@/hooks/useModulePermissions';

type BackupTable = {
  name: string;
  primaryKey: string[];
};

type ImportResult = {
  table: string;
  rows: number;
  status: 'imported' | 'skipped' | 'failed';
  error?: string;
};

type ImportSummary = {
  imported: number;
  failed: number;
  skipped: number;
  results: ImportResult[];
};

const FORMAT_OPTIONS = [
  { value: 'sql', label: 'SQL (.sql)' },
  { value: 'json', label: 'JSON (.json)' },
];

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function filenameFromHeader(header: string | null, fallback: string) {
  const match = header?.match(/filename="([^"]+)"/);
  return match?.[1] || fallback;
}

export default function SettingsBackupPage() {
  const { canCreate, canEdit, loading: permissionsLoading } = useModulePermissions('settings');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tables, setTables] = useState<BackupTable[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'full' | 'custom' | null>(null);
  const [fullFormat, setFullFormat] = useState('sql');
  const [customFormat, setCustomFormat] = useState('sql');
  const [importing, setImporting] = useState(false);
  const [importMode, setImportMode] = useState('merge');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);

  const tableOptions = useMemo(
    () => tables.map((table) => ({ value: table.name, label: table.name })),
    [tables]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/settings/backup');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load database tables');
        if (!cancelled) setTables(Array.isArray(data.tables) ? data.tables : []);
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load database tables';
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const exportBackup = async (scope: 'full' | 'custom') => {
    if (!canCreate || exporting) return;
    if (scope === 'custom' && selected.length === 0) {
      toast.error('Select at least one table for a custom backup');
      return;
    }
    const format = scope === 'full' ? fullFormat : customFormat;
    setExporting(scope);
    setError(null);
    try {
      const res = await fetch('/api/settings/backup/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          format: format === 'json' ? 'json' : 'sql',
          tables: scope === 'custom' ? selected : [],
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Backup failed');
      }
      const blob = await res.blob();
      downloadBlob(
        blob,
        filenameFromHeader(
          res.headers.get('Content-Disposition'),
          `pouyan-${scope}-backup.${format === 'json' ? 'json' : 'sql'}`
        )
      );
      toast.success(scope === 'full' ? 'Full database backup downloaded' : 'Custom backup downloaded');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Backup failed';
      setError(message);
      toast.error(message);
    } finally {
      setExporting(null);
    }
  };

  const startImport = (file: File | null) => {
    if (!file || !canEdit) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith('.json') && !name.endsWith('.sql')) {
      toast.error('Import a .sql or .json backup file');
      return;
    }
    setPendingFile(file);
    setConfirmOpen(true);
  };

  const runImport = async () => {
    if (!pendingFile || importing || !canEdit) return;
    setImporting(true);
    setError(null);
    try {
      const body = new FormData();
      body.append('file', pendingFile);
      body.append('mode', importMode === 'replace' ? 'replace' : 'merge');
      const res = await fetch('/api/settings/backup/import', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setImportSummary(data as ImportSummary);
      toast.success(
        `Imported ${data.imported ?? 0} table(s)` +
          (data.failed ? `, ${data.failed} failed` : '')
      );
      setConfirmOpen(false);
      setPendingFile(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed';
      setError(message);
      toast.error(message);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading || permissionsLoading) {
    return (
      <div className="flex w-full min-w-0 flex-col gap-4">
        <PageSkeleton />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <PageHeader
        title="Backup"
        description="Download a full or custom database backup, then import a saved file. Supported formats: SQL (.sql) and JSON (.json)."
        moreMenu={false}
      />

      {error && <ErrorBanner message={error} />}

      <SectionPanel
        className="w-full"
        title="Supported backup formats"
        description="Choose SQL or JSON when you download a backup. Import accepts both file types."
      >
        <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
            <p className="m-0 text-sm font-semibold text-foreground">SQL (.sql)</p>
            <p className="mt-1 mb-0 text-sm text-slate-600 dark:text-slate-300">
              PostgreSQL INSERT statements for full or custom table backups.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
            <p className="m-0 text-sm font-semibold text-foreground">JSON (.json)</p>
            <p className="mt-1 mb-0 text-sm text-slate-600 dark:text-slate-300">
              Pouyan backup file with table rows for full or custom exports.
            </p>
          </div>
        </div>
      </SectionPanel>

      <div className="grid w-full min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionPanel
          className="w-full"
          title="Full database backup"
          description="Download every public table in this institute database."
        >
          <div className="grid w-full min-w-0 gap-4">
            <p className="m-0 text-sm text-slate-600 dark:text-slate-300">
              {tables.length} table(s) available. Formats: SQL (.sql) and JSON (.json).
            </p>
            <Dropdown
              label="Backup format"
              value={fullFormat}
              onChange={setFullFormat}
              options={FORMAT_OPTIONS}
              disabled={!canCreate || exporting !== null}
            />
            {canCreate ? (
              <PortButton
                variant="primary"
                onClick={() => void exportBackup('full')}
                disabled={exporting !== null || tables.length === 0}
              >
                <Download size={16} />
                {exporting === 'full' ? 'Preparing…' : 'Backup full database'}
              </PortButton>
            ) : (
              <p className="m-0 text-sm text-muted-foreground">
                You need create permission to download a backup.
              </p>
            )}
          </div>
        </SectionPanel>

        <SectionPanel
          className="w-full"
          title="Custom backup"
          description="Choose the tables you want, then download only that part of the database."
        >
          <div className="grid w-full min-w-0 gap-4">
            <MultiSelectField
              label="Tables"
              value={selected}
              onChange={setSelected}
              options={tableOptions}
              placeholder="Search and select tables"
              hint="Formats: SQL (.sql) and JSON (.json)."
              disabled={!canCreate || exporting !== null}
            />
            <Dropdown
              label="Backup format"
              value={customFormat}
              onChange={setCustomFormat}
              options={FORMAT_OPTIONS}
              disabled={!canCreate || exporting !== null}
            />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <PortButton
                variant="ghost"
                onClick={() => setSelected(tables.map((table) => table.name))}
                disabled={!canCreate || tables.length === 0}
              >
                Select all
              </PortButton>
              <PortButton
                variant="ghost"
                onClick={() => setSelected([])}
                disabled={!canCreate || selected.length === 0}
              >
                Clear
              </PortButton>
              {canCreate ? (
                <PortButton
                  variant="primary"
                  onClick={() => void exportBackup('custom')}
                  disabled={exporting !== null || selected.length === 0}
                >
                  <Download size={16} />
                  {exporting === 'custom' ? 'Preparing…' : 'Backup selected tables'}
                </PortButton>
              ) : null}
            </div>
          </div>
        </SectionPanel>

        <SectionPanel
          className="w-full"
          title="Import backup"
          description="Upload a SQL (.sql) or JSON (.json) backup file."
        >
          <div className="grid w-full min-w-0 gap-4">
            <Dropdown
              label="Import mode"
              value={importMode}
              onChange={setImportMode}
              options={[
                { value: 'merge', label: 'Merge with current data' },
                { value: 'replace', label: 'Replace tables in the backup' },
              ]}
              disabled={!canEdit || importing}
            />
            <p className="m-0 text-sm text-slate-600 dark:text-slate-300">
              Supported import formats: SQL (.sql) and JSON (.json). Merge updates matching rows.
              Replace clears those tables first.
            </p>
            {canEdit ? (
              <PortButton
                variant="primary"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
              >
                <Upload size={16} />
                {importing ? 'Importing…' : 'Choose backup file'}
              </PortButton>
            ) : (
              <p className="m-0 text-sm text-muted-foreground">
                You need edit permission to import a backup.
              </p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".sql,.json,application/sql,application/json,text/plain"
              className="hidden"
              onChange={(e) => startImport(e.target.files?.[0] ?? null)}
            />
          </div>
        </SectionPanel>
      </div>

      {importSummary ? (
        <SectionPanel className="w-full" title="Import result">
          <ul className="m-0 max-h-64 list-none overflow-auto p-0">
            {importSummary.results.map((row) => (
              <li
                key={`${row.table}-${row.status}`}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span className="font-medium">{row.table}</span>
                <span className="text-muted-foreground">
                  {row.status} · {row.rows} row(s)
                  {row.error ? ` · ${row.error}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </SectionPanel>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Import this backup?"
        message={
          importMode === 'replace'
            ? `This will delete current rows in the tables inside ${pendingFile?.name || 'the backup file'}, then restore the backup data.`
            : `This will merge ${pendingFile?.name || 'the backup file'} into the current database. Existing rows with the same key will be updated.`
        }
        confirmLabel={importMode === 'replace' ? 'Replace and import' : 'Import backup'}
        submitting={importing}
        onConfirm={() => void runImport()}
        onClose={() => {
          if (importing) return;
          setConfirmOpen(false);
          setPendingFile(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
      />
    </div>
  );
}
