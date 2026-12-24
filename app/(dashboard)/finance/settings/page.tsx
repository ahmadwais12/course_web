'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, ListPageShell, PortButton, SectionPanel, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { timestampLabel } from '@/lib/display';

type AuditRow = { id: string; created_at: string; action: string; entity_type: string; entity_id: string | null };

export default function FinanceSettingsPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [requireApproval, setRequireApproval] = useState('no');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [audit, settings] = await Promise.all([
        fetch('/api/finance/registers?kind=audit'),
        fetch('/api/finance/registers?kind=settings'),
      ]);
      const auditJson = await audit.json();
      const settingsJson = await settings.json();
      if (!audit.ok) throw new Error(auditJson.error || 'Could not load audit trail');
      setRows(auditJson.rows ?? []);
      const setting = (settingsJson.rows ?? [])[0];
      setRequireApproval(setting?.require_journal_approval ? 'yes' : 'no');
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load finance settings';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (AuditRow & Record<string, unknown>)[], searchKeys: ['action', 'entity_type'] });

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/finance/registers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'settings', requireJournalApproval: requireApproval === 'yes' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save settings');
      toast.success('Finance settings saved');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ListPageShell title="Financial Settings and Audit Trail" description="Posting controls, journal approval, and accounting audit history." search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search audit actions…" loading={loading} columns={[
      { key: 'created_at', header: 'When', render: (row) => timestampLabel(row.created_at) },
      { key: 'action', header: 'Action' },
      { key: 'entity_type', header: 'Entity' },
      { key: 'entity_id', header: 'Record' },
    ]} rows={list.rows as AuditRow[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No accounting audit events yet.">
      <SectionPanel title="Posting controls">
        <div className="flex flex-wrap items-end gap-3">
          <Dropdown label="Require journal approval" value={requireApproval} onChange={setRequireApproval} options={[{ value: 'no', label: 'Post immediately' }, { value: 'yes', label: 'Require approval' }]} />
          <PortButton disabled={saving} onClick={() => void save()}>Save settings</PortButton>
        </div>
      </SectionPanel>
      <StatCard label="Audit events" value={rows.length} accent="blue" />
      {error && <ErrorBanner message={error} />}
    </ListPageShell>
  );
}
