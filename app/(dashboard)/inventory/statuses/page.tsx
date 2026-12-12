'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { EmptyState, ErrorBanner, ListPageShell, SectionPanel, Skeleton, StatCard, StatusChip, statusToneFromValue } from '@/components/ports';
import { useListQuery } from '@/hooks/useListQuery';
import { toast } from '@/components/ui/Toast';

type StatusRecord = {
  id: string;
  name: string;
  type: string;
  status: string;
  detail: string;
  updatedAt: string;
  href: string;
};

type StatusPayload = { rows: StatusRecord[]; byStatus: { status: string; count: number }[]; total: number };

export default function InventoryStatusesPage() {
  const [data, setData] = useState<StatusPayload>({ rows: [], byStatus: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/inventory/statuses');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load inventory statuses');
      setData({ rows: result.rows ?? [], byStatus: result.byStatus ?? [], total: result.total ?? 0 });
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load inventory statuses';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const typeOptions = useMemo(() =>
    [...new Set(data.rows.map((row) => row.type))].sort().map((value) => ({ value, label: value })),
  [data.rows]);
  const statusOptions = useMemo(() =>
    data.byStatus.map(({ status }) => ({ value: status, label: status })), [data.byStatus]);
  const filterKey = `${typeFilter}:${statusFilter}`;
  const list = useListQuery({
    items: data.rows,
    searchKeys: ['name', 'type', 'status', 'detail'],
    filterKey,
    filterFn: (row) => (!typeFilter || row.type === typeFilter) && (!statusFilter || row.status === statusFilter),
  });

  const stockAlerts = data.rows.filter((row) => row.type === 'Stock item' && ['Low stock', 'Out of stock'].includes(row.status)).length;

  return (
    <ListPageShell
      title="Inventory Statuses"
      description="See current status for fixed assets, projects, stock items, and purchase orders in one place."
      search={list.search}
      onSearchChange={list.setSearch}
      searchPlaceholder="Search records and statuses…"
      filters={[
        { key: 'type', label: 'Record type', value: typeFilter, options: typeOptions, onChange: setTypeFilter },
        { key: 'status', label: 'Status', value: statusFilter, options: statusOptions, onChange: setStatusFilter },
      ]}
      onResetFilters={() => { list.reset(); setTypeFilter(''); setStatusFilter(''); }}
      columns={[
        { key: 'name', header: 'Record', render: (row) => <div><p className="m-0 font-semibold">{row.name || 'Untitled'}</p><p className="m-0 mt-0.5 text-xs text-muted-foreground">{row.detail}</p></div> },
        { key: 'type', header: 'Type', render: (row) => <span className="text-muted-foreground">{row.type}</span> },
        { key: 'status', header: 'Status', render: (row) => <StatusChip label={row.status} tone={statusToneFromValue(row.status)} /> },
        { key: 'updatedAt', header: 'Updated', render: (row) => row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '—' },
        { key: 'open', header: '', align: 'right', render: (row) => <Link href={row.href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Open <ArrowUpRight size={14} /></Link> },
      ]}
      rows={list.rows}
      rowKey={(row) => row.id}
      loading={loading}
      page={list.page}
      perPage={list.perPage}
      total={list.total}
      onPageChange={list.setPage}
      onPerPageChange={list.setPerPage}
      emptyMessage="No inventory status records match your filters."
    >
      {error && <ErrorBanner message={error} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Tracked records" value={loading ? '—' : data.total} hint="Assets, projects, stock, and purchase orders" accent="blue" />
        <StatCard label="Status values" value={loading ? '—' : data.byStatus.length} hint="Distinct statuses currently in use" accent="purple" />
        <StatCard label="Stock alerts" value={loading ? '—' : stockAlerts} hint="Low or out of stock items" accent="gold" />
      </div>
      <SectionPanel title="Status overview" description="Counts update from the current inventory and asset records.">
        {loading ? <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : data.byStatus.length ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {data.byStatus.map((item) => <div key={item.status} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5"><StatusChip label={item.status} tone={statusToneFromValue(item.status)} /><span className="text-sm font-bold tabular-nums">{item.count}</span></div>)}
          </div>
        ) : <EmptyState title="No statuses yet" description="Status totals will appear when inventory records are added." />}
      </SectionPanel>
    </ListPageShell>
  );
}
