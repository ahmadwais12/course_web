'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

type Account = { id: string; code: string; name: string; currency_code: string | null; account_kind: string | null };
type Txn = { id: string; txn_date: string; txn_type: string; amount: string | number; currency_code: string | null; description: string | null };

export default function CashBankPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [rows, setRows] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ txnType: 'deposit', amount: '', currencyCode: 'AFN', description: '', bankAccountId: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/cash-bank');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load cash and bank');
      setAccounts(data.accounts ?? []);
      setRows(data.rows ?? []);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load cash and bank';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (Txn & Record<string, unknown>)[], searchKeys: ['txn_type', 'description', 'currency_code'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/cash-bank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not record transfer');
      toast.success('Cash or bank movement posted');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not record transfer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell title="Cash and Bank Management" description="Separate AFN and USD cash and bank ledgers, deposits, and withdrawals." primaryAction={{ label: 'Record Transfer', onClick: () => setOpen(true) }} search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search cash and bank movements…" loading={loading} columns={[
        { key: 'txn_date', header: 'Date' },
        { key: 'txn_type', header: 'Type' },
        { key: 'amount', header: 'Amount', align: 'right', render: (row) => money(row.amount, row.currency_code || 'AFN') },
        { key: 'currency_code', header: 'Currency' },
        { key: 'description', header: 'Description' },
      ]} rows={list.rows as Txn[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No cash or bank movements yet.">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {accounts.map((account) => <StatCard key={account.id} label={`${account.name}`} value={account.currency_code || account.code} accent={account.account_kind === 'cash' ? 'green' : 'blue'} />)}
        </div>
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="Cash or bank movement" onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Post" submitting={saving} formId="cash-form" />}>
        <form id="cash-form" onSubmit={save} className="space-y-3">
          <Dropdown label="Type" value={form.txnType} onChange={(value) => setForm((prev) => ({ ...prev, txnType: value }))} options={[{ value: 'deposit', label: 'Cash deposit' }, { value: 'withdrawal', label: 'Bank withdrawal' }]} />
          <Dropdown label="Bank / cash ledger" value={form.bankAccountId} onChange={(value) => setForm((prev) => ({ ...prev, bankAccountId: value }))} options={accounts.map((account) => ({ value: account.id, label: `${account.code} · ${account.name}` }))} />
          <InputField label="Amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
          <Dropdown label="Currency" value={form.currencyCode} onChange={(value) => setForm((prev) => ({ ...prev, currencyCode: value }))} options={[{ value: 'AFN', label: 'AFN' }, { value: 'USD', label: 'USD' }]} />
          <InputField label="Description" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
        </form>
      </FormDialog>
    </>
  );
}
