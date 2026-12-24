'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, ListPageShell, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';

type MappingRow = {
  id: string;
  module: string;
  transaction_type: string;
  category: string | null;
  debit_account_id: string | null;
  credit_account_id: string | null;
  description: string | null;
  is_active: boolean | null;
};

export default function AccountMappingsPage() {
  const [rows, setRows] = useState<MappingRow[]>([]);
  const [accounts, setAccounts] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/mappings');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load mappings');
      setRows(data.rows ?? []);
      setAccounts((data.accounts ?? []).map((row: { id: string; account_code: string | null; name: string }) => ({ value: row.id, label: `${row.account_code ?? ''} ${row.name}` })));
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load mappings';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (MappingRow & Record<string, unknown>)[], searchKeys: ['module', 'transaction_type', 'category', 'description'] });

  const update = async (id: string, patch: Record<string, string>) => {
    try {
      const res = await fetch('/api/finance/mappings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...patch }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update mapping');
      toast.success('Mapping updated');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not update mapping');
    }
  };

  return (
    <ListPageShell
      title="Financial Account Mapping"
      description="Choose the debit and credit posting accounts for every finance transaction type."
      search={list.search}
      onSearchChange={list.setSearch}
      searchPlaceholder="Search module or transaction…"
      loading={loading}
      columns={[
        { key: 'category', header: 'Category' },
        { key: 'transaction_type', header: 'Transaction' },
        { key: 'description', header: 'Description' },
        { key: 'debit_account_id', header: 'Debit account', render: (row) => <Dropdown value={row.debit_account_id ?? ''} onChange={(value) => void update(row.id, { debitAccountId: value })} options={accounts} /> },
        { key: 'credit_account_id', header: 'Credit account', render: (row) => <Dropdown value={row.credit_account_id ?? ''} onChange={(value) => void update(row.id, { creditAccountId: value })} options={accounts} /> },
      ]}
      rows={list.rows as MappingRow[]}
      rowKey={(row) => row.id}
      page={list.page}
      perPage={list.perPage}
      total={list.total}
      onPageChange={list.setPage}
      onPerPageChange={list.setPerPage}
      emptyMessage="Initialize accounting to create default mappings."
    >
      <StatCard label="Mappings" value={rows.length} accent="blue" />
      {error && <ErrorBanner message={error} />}
    </ListPageShell>
  );
}
