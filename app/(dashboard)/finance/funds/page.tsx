'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

type Fund = { id: string; code: string; name: string; is_restricted: boolean | null };
type Txn = { id: string; txn_date: string; direction: string; amount: string | number; currency_code: string | null; description: string | null };

export default function FundsPage() {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [rows, setRows] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fundId: '', amount: '', direction: 'receipt', currencyCode: 'AFN', description: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/funds');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load funds');
      setFunds(data.funds ?? []);
      setRows(data.rows ?? []);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load funds';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (Txn & Record<string, unknown>)[], searchKeys: ['direction', 'description'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/funds', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not record fund transaction');
      toast.success('Fund transaction posted');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not record fund transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell title="Donations, Grants and Funds" description="Restricted donations, Zakat, Waqf, and scholarship funds stay separate from unrestricted income." primaryAction={{ label: 'Record Fund Transaction', onClick: () => setOpen(true) }} search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search fund transactions…" loading={loading} columns={[
        { key: 'txn_date', header: 'Date' },
        { key: 'direction', header: 'Direction' },
        { key: 'amount', header: 'Amount', align: 'right', render: (row) => money(row.amount, row.currency_code || 'AFN') },
        { key: 'description', header: 'Description' },
      ]} rows={list.rows as Txn[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No fund transactions yet.">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {funds.map((fund) => <StatCard key={fund.id} label={`${fund.name}${fund.is_restricted ? ' · restricted' : ''}`} value={fund.code} accent={fund.is_restricted ? 'gold' : 'green'} />)}
        </div>
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="Fund transaction" onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Post" submitting={saving} formId="fund-form" />}>
        <form id="fund-form" onSubmit={save} className="space-y-3">
          <Dropdown label="Fund" value={form.fundId} onChange={(value) => setForm((prev) => ({ ...prev, fundId: value }))} options={funds.map((fund) => ({ value: fund.id, label: `${fund.code} · ${fund.name}` }))} />
          <Dropdown label="Direction" value={form.direction} onChange={(value) => setForm((prev) => ({ ...prev, direction: value }))} options={[{ value: 'receipt', label: 'Receipt' }, { value: 'disbursement', label: 'Disbursement' }]} />
          <InputField label="Amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
          <Dropdown label="Currency" value={form.currencyCode} onChange={(value) => setForm((prev) => ({ ...prev, currencyCode: value }))} options={[{ value: 'AFN', label: 'AFN' }, { value: 'USD', label: 'USD' }]} />
          <InputField label="Description" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
        </form>
      </FormDialog>
    </>
  );
}
