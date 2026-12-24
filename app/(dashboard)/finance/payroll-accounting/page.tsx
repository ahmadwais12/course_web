'use client';

import { useCallback, useEffect, useState } from 'react';
import { ErrorBanner, ListPageShell, PortButton, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

type Row = { id: string; name: string | null; payroll_period: string | null; total_net: string | number | null; status: string | null; currency_code: string | null };

export default function PayrollAccountingPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/operations?kind=payroll');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load payroll');
      setRows(data.rows ?? []);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load payroll';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (Row & Record<string, unknown>)[], searchKeys: ['name', 'payroll_period', 'status'] });

  const post = async (row: Row, kind: 'payroll-post' | 'payroll-pay') => {
    setBusyId(row.id);
    try {
      const res = await fetch('/api/finance/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, payrollId: row.id, amount: row.total_net, currencyCode: row.currency_code || 'AFN' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post payroll');
      toast.success(kind === 'payroll-pay' ? 'Payroll payment posted' : 'Payroll accrued');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not post payroll');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ListPageShell title="Payroll Accounting" description="Post existing payroll runs to salary expense, salaries payable, and bank." search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search payroll runs…" loading={loading} columns={[
      { key: 'name', header: 'Run' },
      { key: 'payroll_period', header: 'Period' },
      { key: 'total_net', header: 'Net', align: 'right', render: (row) => money(row.total_net ?? 0, row.currency_code || 'AFN') },
      { key: 'status', header: 'Status' },
      { key: 'actions', header: 'Actions', align: 'right', render: (row) => (
        <div className="flex justify-end gap-2">
          <PortButton variant="secondary" disabled={busyId === row.id} onClick={() => void post(row, 'payroll-post')}>Accrue</PortButton>
          <PortButton variant="secondary" disabled={busyId === row.id} onClick={() => void post(row, 'payroll-pay')}>Pay</PortButton>
        </div>
      ) },
    ]} rows={list.rows as Row[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No payroll runs yet.">
      <StatCard label="Payroll runs" value={rows.length} accent="blue" />
      {error && <ErrorBanner message={error} />}
    </ListPageShell>
  );
}
