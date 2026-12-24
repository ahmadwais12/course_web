'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, PortButton, StatCard, TextAreaField } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

type Row = { id: string; statement_date: string; statement_balance: string | number; book_balance: string | number; difference: string | number; status: string; notes: string | null };

export default function BankReconciliationPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [banks, setBanks] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ bankAccountId: '', statementBalance: '', bookBalance: '', notes: '', date: new Date().toISOString().slice(0, 10) });
  const [csv, setCsv] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/operations?kind=reconciliation');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load reconciliations');
      setRows(data.rows ?? []);
      setBanks((data.banks ?? []).map((row: { id: string; code: string; name: string }) => ({ value: row.id, label: `${row.code} · ${row.name}` })));
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load reconciliations';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (Row & Record<string, unknown>)[], searchKeys: ['status', 'notes'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'reconcile', ...form }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save reconciliation');
      toast.success('Reconciliation saved');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save reconciliation');
    } finally {
      setSaving(false);
    }
  };

  const importCsv = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const lines = csv.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
        const [date, amount, description, reference] = line.split(',').map((part) => part.trim());
        return { date, amount, description, reference };
      });
      const res = await fetch('/api/finance/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'statement-import', bankAccountId: form.bankAccountId, lines }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not import statement');
      toast.success(`Imported ${data.imported} statement lines`);
      setImportOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not import statement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell title="Bank Reconciliation" description="Import statement lines and compare them with posted bank books." primaryAction={{ label: 'New Reconciliation', onClick: () => setOpen(true) }} secondaryActions={<PortButton variant="secondary" onClick={() => setImportOpen(true)}>Import statement CSV</PortButton>} search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search reconciliations…" loading={loading} columns={[
        { key: 'statement_date', header: 'Statement date' },
        { key: 'statement_balance', header: 'Statement', align: 'right', render: (row) => money(row.statement_balance, 'AFN') },
        { key: 'book_balance', header: 'Books', align: 'right', render: (row) => money(row.book_balance, 'AFN') },
        { key: 'difference', header: 'Difference', align: 'right', render: (row) => money(row.difference, 'AFN') },
        { key: 'status', header: 'Status' },
      ]} rows={list.rows as Row[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No reconciliations yet.">
        <StatCard label="Reconciliations" value={rows.length} accent="blue" />
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="Reconcile bank account" onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Save" submitting={saving} formId="recon-form" />}>
        <form id="recon-form" onSubmit={save} className="space-y-3">
          <Dropdown label="Bank account" value={form.bankAccountId} onChange={(value) => setForm((prev) => ({ ...prev, bankAccountId: value }))} options={banks} />
          <InputField label="Statement date" type="date" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} />
          <InputField label="Statement balance" value={form.statementBalance} onChange={(e) => setForm((prev) => ({ ...prev, statementBalance: e.target.value }))} />
          <InputField label="Book balance" value={form.bookBalance} onChange={(e) => setForm((prev) => ({ ...prev, bookBalance: e.target.value }))} />
          <TextAreaField label="Notes" value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
        </form>
      </FormDialog>
      <FormDialog open={importOpen} title="Import statement" onClose={() => setImportOpen(false)} footer={<FormDialogFooter onCancel={() => setImportOpen(false)} submitLabel="Import" submitting={saving} formId="import-form" />}>
        <form id="import-form" onSubmit={importCsv} className="space-y-3">
          <Dropdown label="Bank account" value={form.bankAccountId} onChange={(value) => setForm((prev) => ({ ...prev, bankAccountId: value }))} options={banks} />
          <TextAreaField label="CSV lines: date,amount,description,reference" value={csv} onChange={(e) => setCsv(e.target.value)} />
        </form>
      </FormDialog>
    </>
  );
}
