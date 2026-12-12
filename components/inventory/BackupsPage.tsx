'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, HardDrive, RefreshCw } from 'lucide-react';
import {
  ErrorBanner,
  ListPageShell,
  PortButton,
  RowActions,
  SearchBar,
  SectionPanel,
  StatCard,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { timestampLabel } from '@/lib/display';
import { downloadFile } from '@/lib/download';

type Backup = { name: string; size: number; created_at: string; status?: string; backup_type?: string };
type CatalogTable = { table_name: string; module: string; description: string; enabled: boolean };
type CatalogBucket = { id: string; name: string; public: boolean };
type TableDependency = { child_table: string; parent_table: string };
type BackupJob = {
  id: string;
  job_type: string;
  status: string;
  progress: Record<string, unknown>;
  created_at: string;
  started_at?: string | null;
  completed_at?: string | null;
  error_message?: string | null;
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function BackupsPage() {
  const [rows, setRows] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tables, setTables] = useState<CatalogTable[]>([]);
  const [buckets, setBuckets] = useState<CatalogBucket[]>([]);
  const [dependencies, setDependencies] = useState<TableDependency[]>([]);
  const [jobs, setJobs] = useState<BackupJob[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [selectedBuckets, setSelectedBuckets] = useState<string[]>([]);
  const [includeStorage, setIncludeStorage] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [queueing, setQueueing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory/backups');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load backups');
      setRows(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load backups');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadBackupCatalog = useCallback(async () => {
    try {
      const [catalogRes, jobsRes] = await Promise.all([
        fetch('/api/system/backups/catalog'),
        fetch('/api/system/backups/jobs'),
      ]);
      const catalog = await catalogRes.json();
      const jobsData = await jobsRes.json();
      if (!catalogRes.ok) throw new Error(catalog.error || 'Could not load the approved backup catalog.');
      if (!jobsRes.ok) throw new Error(jobsData.error || 'Could not load backup jobs.');
      setTables(Array.isArray(catalog.tables) ? catalog.tables : []);
      setBuckets(Array.isArray(catalog.buckets) ? catalog.buckets : []);
      setDependencies(Array.isArray(catalog.dependencies) ? catalog.dependencies : []);
      setJobs(Array.isArray(jobsData) ? jobsData : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the backup catalog.');
    }
  }, []);

  useEffect(() => {
    loadBackupCatalog();
  }, [loadBackupCatalog]);

  const groupedTables = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    return tables.filter((table) => !query || `${table.table_name} ${table.module} ${table.description}`.toLowerCase().includes(query))
      .reduce<Record<string, CatalogTable[]>>((groups, table) => {
        (groups[table.module] ??= []).push(table);
        return groups;
      }, {});
  }, [tables, catalogSearch]);

  const automaticallyIncluded = useMemo(() => {
    const parents = new Map<string, string[]>();
    for (const dependency of dependencies) {
      parents.set(dependency.child_table, [...(parents.get(dependency.child_table) ?? []), dependency.parent_table]);
    }
    const included = new Set(selected);
    const pending = [...selected];
    while (pending.length) {
      for (const parent of parents.get(pending.pop()!) ?? []) {
        if (!included.has(parent)) {
          included.add(parent);
          pending.push(parent);
        }
      }
    }
    return [...included].filter((name) => !selected.includes(name));
  }, [dependencies, selected]);

  const queueBackup = async (jobType: 'full' | 'custom') => {
    setQueueing(true);
    setError(null);
    try {
      const res = await fetch('/api/system/backups/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobType,
          tables: selected,
          buckets: selectedBuckets,
          includeStorage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not queue backup.');
      toast.success(data.message || 'Backup job queued.');
      await loadBackupCatalog();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not queue backup.');
    } finally {
      setQueueing(false);
    }
  };

  const create = async () => {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/inventory/backups', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Backup failed');
      toast.success(`Backup created with ${data.files ?? 0} file(s)`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Backup failed');
    } finally {
      setCreating(false);
    }
  };

  const list = useListQuery({
    items: rows as (Backup & Record<string, unknown>)[],
    searchKeys: ['name'],
    filterKey: '',
  });

  const totalSize = rows.reduce((sum, row) => sum + row.size, 0);

  return (
    <div className="space-y-5">
      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <SectionPanel
        title="Database and storage backups"
        description="Choose an approved database scope and optional storage buckets. Jobs are recorded for a trusted backup worker."
        headerRight={<PortButton onClick={loadBackupCatalog} disabled={queueing}><RefreshCw size={15} /> Refresh jobs</PortButton>}
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <StatCard label="Approved tables" value={tables.length} accent="blue" />
          <StatCard label="Storage buckets" value={buckets.length} accent="purple" />
          <StatCard label="Queued jobs" value={jobs.filter((job) => job.status === 'queued' || job.status === 'running').length} accent="green" />
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          <PortButton variant="primary" disabled={queueing || tables.length === 0} onClick={() => queueBackup('full')}>
            {queueing ? 'Queueing…' : 'Queue full backup'}
          </PortButton>
          <PortButton disabled={queueing || selected.length === 0} onClick={() => queueBackup('custom')}>
            Queue custom ({selected.length})
          </PortButton>
          <PortButton disabled={tables.length === 0} onClick={() => setSelected(selected.length === tables.length ? [] : tables.map((table) => table.table_name))}>
            {selected.length === tables.length ? 'Deselect all' : 'Select all'}
          </PortButton>
        </div>
        {automaticallyIncluded.length > 0 && <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
          Foreign key dependencies will also be included: {automaticallyIncluded.join(', ')}.
        </div>}
        <SearchBar value={catalogSearch} onChange={setCatalogSearch} placeholder="Search approved tables…" className="mb-4 max-w-lg" />
        <div className="grid gap-4 lg:grid-cols-2">
          {Object.entries(groupedTables).map(([module, items]) => (
            <section key={module} className="rounded-xl border border-border p-4">
              <h3 className="mb-3 text-sm font-semibold">{module} <span className="text-muted-foreground">({items.length})</span></h3>
              <div className="space-y-2">
                {items.map((table) => (
                  <label key={table.table_name} className="flex cursor-pointer items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selected.includes(table.table_name)}
                      onChange={(event) => setSelected((current) => event.target.checked ? [...current, table.table_name] : current.filter((name) => name !== table.table_name))}
                      className="mt-1 accent-blue-500"
                    />
                    <span><span className="font-medium">{table.table_name}</span><span className="block text-xs text-muted-foreground">{table.description}</span></span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={includeStorage} onChange={(event) => setIncludeStorage(event.target.checked)} className="accent-blue-500" />
            Include selected storage buckets
          </label>
          {includeStorage && <div className="mt-3 grid gap-2 sm:grid-cols-2">{buckets.map((bucket) => (
            <label key={bucket.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selectedBuckets.includes(bucket.name)} onChange={(event) => setSelectedBuckets((current) => event.target.checked ? [...current, bucket.name] : current.filter((name) => name !== bucket.name))} className="accent-blue-500" />
              {bucket.name}{bucket.public ? ' · public' : ' · private'}
            </label>
          ))}</div>}
        </div>
      </SectionPanel>

      <SectionPanel title="Backup job history" description="Progress and completion status come from the backend worker; no estimated progress is shown.">
        {jobs.length === 0 ? <p className="text-sm text-muted-foreground">No queued or completed database backup jobs.</p> : (
          <ul className="space-y-3">{jobs.map((job) => <li key={job.id} className="flex flex-wrap justify-between gap-3 rounded-xl border border-border p-3 text-sm">
            <div><div className="font-medium">{job.job_type} backup · {job.status}</div><div className="text-xs text-muted-foreground">{timestampLabel(job.created_at)} · {job.id}</div>{job.error_message && <div className="mt-1 text-destructive">{job.error_message}</div>}</div>
            <span className="text-xs text-muted-foreground">{job.completed_at ? `Completed ${timestampLabel(job.completed_at)}` : job.started_at ? `Started ${timestampLabel(job.started_at)}` : 'Waiting for worker'}</span>
          </li>)}</ul>
        )}
        <p className="mt-4 text-xs text-muted-foreground">Import preview and restore strategies require the trusted restore worker. Job creation alone does not mean a backup has been created or verified.</p>
      </SectionPanel>

      <ListPageShell
        title="Backups"
        description="Verified database and storage archives from the worker, plus legacy local JSON snapshots."
        primaryAction={{ label: creating ? 'Creating…' : 'Create backup', onClick: create }}
        secondaryActions={
          <PortButton onClick={load} disabled={loading}>
            Refresh
          </PortButton>
        }
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search backups by file name…"
        onResetFilters={() => list.reset()}
        columns={[
          { key: 'name', header: 'Backup file' },
          { key: 'backup_type', header: 'Type', render: (row) => row.backup_type || 'legacy' },
          { key: 'status', header: 'Status', render: (row) => row.status || 'local' },
          { key: 'size', header: 'Size', align: 'right', render: (row) => formatSize(row.size) },
          {
            key: 'created_at',
            header: 'Created at',
            render: (row) => timestampLabel(row.created_at),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end">
                <RowActions
                  items={[
                    {
                      key: 'download',
                      label: 'Download',
                      icon: <Download size={16} />,
                      onClick: () => downloadFile(`/api/inventory/backups/${encodeURIComponent(row.name)}`),
                    },
                  ]}
                />
              </div>
            ),
          },
        ]}
        rows={list.rows}
        rowKey={(row) => String(row.name)}
        loading={loading}
        emptyMessage="No backups yet. Create the first snapshot."
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatCard label="Backups" value={rows.length} accent="blue" />
          <StatCard label="Total size" value={formatSize(totalSize)} accent="green" />
          <StatCard label="Latest" value={rows[0] ? timestampLabel(rows[0].created_at) : '—'} accent="purple" />
        </div>

        <SectionPanel
          title="What is included"
          description="A backup ZIP contains the current JSON stores. Download it before large imports or deletions."
        >
          <ul className="list-disc space-y-1 ps-5 text-sm text-muted-foreground">
            <li>
              <HardDrive size={14} className="inline" /> Verified worker archives contain the approved database tables, selected storage objects, manifest, and checksums.
            </li>
            <li>Encrypted .dfbak archives require the worker's configured passphrase for decryption.</li>
            <li>Legacy ZIP snapshots contain only local JSON files and are not a full Supabase backup.</li>
          </ul>
        </SectionPanel>
      </ListPageShell>
    </div>
  );
}
