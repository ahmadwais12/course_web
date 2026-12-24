'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

type BudgetRow = { id: string; name: string; fiscal_year: string | null; period_type: string | null; status: string | null };

export default function BudgetsPage() {
  const [rows, setRows] = useState<BudgetRow[]>([]);
  const [accounts, setAccounts] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', fiscalYear: String(new Date().getFullYear()), periodType: 'annual', accountId: '', amount: '', periodMonth: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [budgets, coa] = await Promise.all([fetch('/api/finance/registers?kind=budgets'), fetch('/api/finance/chart-of-accounts')]);
      const budgetJson = await budgets.json();
      const coaJson = await coa.json();
      if (!budgets.ok) throw new Error(budgetJson.error || 'Could not load budgets');
      setRows(budgetJson.rows ?? []);
      setAccounts((coaJson.rows ?? []).filter((row: { isPosting?: boolean; isActive: boolean }) => row.isActive && row.isPosting !== false).map((row: { id: string; code: string | null; name: string }) => ({ value: row.id, label: `${row.code ?? ''} ${row.name}` })));
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load budgets';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (BudgetRow & Record<string, unknown>)[], searchKeys: ['name', 'status', 'fiscal_year'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/registers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'budgets', ...form }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save budget');
      toast.success('Budget saved');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save budget');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell title="Budgets and Forecasting" description="Annual, monthly, and account-level budgets." primaryAction={{ label: 'New Budget', onClick: () => setOpen(true) }} search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search budgets…" loading={loading} columns={[
        { key: 'name', header: 'Budget' },
        { key: 'fiscal_year', header: 'Year' },
        { key: 'period_type', header: 'Period' },
        { key: 'status', header: 'Status' },
      ]} rows={list.rows as BudgetRow[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No budgets yet.">
        <StatCard label="Budgets" value={rows.length} accent="blue" />
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="New Budget" onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Save" submitting={saving} formId="budget-form" />}>
        <form id="budget-form" onSubmit={save} className="space-y-3">
          <InputField label="Name" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
          <InputField label="Fiscal year" value={form.fiscalYear} onChange={(e) => setForm((prev) => ({ ...prev, fiscalYear: e.target.value }))} />
          <Dropdown label="Period" value={form.periodType} onChange={(value) => setForm((prev) => ({ ...prev, periodType: value }))} options={[{ value: 'annual', label: 'Annual' }, { value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' }]} />
          <Dropdown label="Account" value={form.accountId} onChange={(value) => setForm((prev) => ({ ...prev, accountId: value }))} options={accounts} />
          <InputField label="Budget amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
          <InputField label="Month (optional)" value={form.periodMonth} onChange={(e) => setForm((prev) => ({ ...prev, periodMonth: e.target.value }))} />
          <p className="text-xs text-muted-foreground">Amounts are stored with accounting precision and displayed as {money(form.amount || 0, 'AFN')}.</p>
        </form>
      </FormDialog>
    </>
  );
}
