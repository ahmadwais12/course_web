'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, PortButton, StatCard, StatusChip } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { dateLabel, money } from '@/lib/display';
import { addDecimal8, compareDecimal8, subtractDecimal8 } from '@/lib/money';

type JournalRow = {
  id: string;
  journal_no: string | null;
  journal_date: string | null;
  description: string | null;
  total_debit: string | number | null;
  currency_code: string | null;
  status: string | null;
  source_module: string | null;
};

type Line = { accountId: string; description: string; debit: string; credit: string };

export default function JournalEntriesPage() {
  const [rows, setRows] = useState<JournalRow[]>([]);
  const [accounts, setAccounts] = useState<{ value: string; label: string }[]>([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), description: '', currencyCode: 'AFN', exchangeRate: '1' });
  const [lines, setLines] = useState<Line[]>([
    { accountId: '', description: '', debit: '', credit: '0' },
    { accountId: '', description: '', debit: '0', credit: '' },
  ]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [journals, coa] = await Promise.all([fetch('/api/finance/journals'), fetch('/api/finance/chart-of-accounts')]);
      const journalJson = await journals.json();
      const coaJson = await coa.json();
      if (!journals.ok) throw new Error(journalJson.error || 'Could not load journals');
      setRows(journalJson.rows ?? []);
      setBaseCurrencyCode(journalJson.baseCurrencyCode || 'AFN');
      setAccounts((coaJson.rows ?? []).filter((row: { isActive: boolean; isPosting?: boolean }) => row.isActive && row.isPosting !== false).map((row: { id: string; code: string | null; name: string }) => ({ value: row.id, label: `${row.code ?? ''} ${row.name}` })));
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load journals';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const debitTotal = useMemo(() => addDecimal8(lines.map((line) => line.debit || '0')), [lines]);
  const creditTotal = useMemo(() => addDecimal8(lines.map((line) => line.credit || '0')), [lines]);
  const balanced = compareDecimal8(debitTotal, creditTotal) === 0 && debitTotal !== '0';
  const list = useListQuery({ items: rows as (JournalRow & Record<string, unknown>)[], searchKeys: ['journal_no', 'description', 'status', 'source_module'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/journals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, referenceType: 'journal', status: 'posted', lines }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post journal');
      toast.success(data.duplicate ? 'Journal already posted' : 'Journal posted');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not post journal');
    } finally {
      setSaving(false);
    }
  };

  const reverse = async (row: JournalRow) => {
    try {
      const res = await fetch('/api/finance/journals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reverse', journalId: row.id, reason: 'User reversal' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reverse journal');
      toast.success('Journal reversed');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not reverse journal');
    }
  };

  return (
    <>
      <ListPageShell
        title="Journal Entries"
        description="Manual and automatic double-entry journals with balanced debit and credit lines."
        primaryAction={{ label: 'New Journal', onClick: () => setOpen(true) }}
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search journal number or description…"
        loading={loading}
        columns={[
          { key: 'journal_no', header: 'Number' },
          { key: 'journal_date', header: 'Date', render: (row) => dateLabel(row.journal_date) },
          { key: 'description', header: 'Description' },
          { key: 'source_module', header: 'Source' },
          { key: 'total_debit', header: 'Amount', align: 'right', render: (row) => money(row.total_debit ?? 0, row.currency_code || baseCurrencyCode) },
          { key: 'status', header: 'Status', render: (row) => <StatusChip label={row.status || 'posted'} tone={row.status === 'reversed' ? 'gray' : 'green'} /> },
          { key: 'actions', header: 'Actions', align: 'right', render: (row) => row.status !== 'reversed' ? <PortButton variant="secondary" onClick={() => void reverse(row)}>Reverse</PortButton> : null },
        ]}
        rows={list.rows as JournalRow[]}
        rowKey={(row) => row.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No journal entries yet."
      >
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Journals" value={rows.length} accent="blue" />
          <StatCard label="Posted" value={rows.filter((row) => row.status !== 'reversed').length} accent="green" />
        </div>
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="New Journal Entry" onClose={() => setOpen(false)} maxWidth="lg" footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Post Journal" submitting={saving} formId="journal-form" />}>
        <form id="journal-form" onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField label="Date" type="date" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} />
            <InputField label="Description" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
            <Dropdown label="Currency" value={form.currencyCode} onChange={(value) => setForm((prev) => ({ ...prev, currencyCode: value, exchangeRate: value === baseCurrencyCode ? '1' : prev.exchangeRate }))} options={[{ value: 'AFN', label: 'AFN' }, { value: 'USD', label: 'USD' }]} />
            <InputField label="Exchange rate" value={form.exchangeRate} onChange={(e) => setForm((prev) => ({ ...prev, exchangeRate: e.target.value }))} />
          </div>
          {lines.map((line, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-4">
              <Dropdown label="Account" value={line.accountId} onChange={(value) => setLines((prev) => prev.map((item, i) => i === index ? { ...item, accountId: value } : item))} options={accounts} />
              <InputField label="Debit" value={line.debit} onChange={(e) => setLines((prev) => prev.map((item, i) => i === index ? { ...item, debit: e.target.value, credit: e.target.value ? '0' : item.credit } : item))} />
              <InputField label="Credit" value={line.credit} onChange={(e) => setLines((prev) => prev.map((item, i) => i === index ? { ...item, credit: e.target.value, debit: e.target.value ? '0' : item.debit } : item))} />
              <InputField label="Line note" value={line.description} onChange={(e) => setLines((prev) => prev.map((item, i) => i === index ? { ...item, description: e.target.value } : item))} />
            </div>
          ))}
          <PortButton type="button" variant="secondary" onClick={() => setLines((prev) => [...prev, { accountId: '', description: '', debit: '0', credit: '0' }])}>Add line</PortButton>
          <p className={`text-sm ${balanced ? 'text-green-700' : 'text-amber-700'}`}>Debit {debitTotal} · Credit {creditTotal} · Difference {compareDecimal8(debitTotal, creditTotal) >= 0 ? subtractDecimal8(debitTotal, creditTotal) : subtractDecimal8(creditTotal, debitTotal)} · {balanced ? 'Balanced' : 'Unbalanced'}</p>
          <PortButton type="button" variant="secondary" disabled={saving} onClick={() => {
            void (async () => {
              setSaving(true);
              try {
                const res = await fetch('/api/finance/journals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, referenceType: 'journal', status: 'draft', lines }) });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not save draft');
                toast.success('Draft journal saved');
                setOpen(false);
                await load();
              } catch (e) {
                toast.error(e instanceof Error ? e.message : 'Could not save draft');
              } finally {
                setSaving(false);
              }
            })();
          }}>Save draft</PortButton>
        </form>
      </FormDialog>
    </>
  );
}
