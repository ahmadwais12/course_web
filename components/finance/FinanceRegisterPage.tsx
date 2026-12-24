'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Dropdown,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  InputField,
  ListPageShell,
  StatCard,
  TextAreaField,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';

export type RegisterField = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea';
  options?: { value: string; label: string }[];
};

export default function FinanceRegisterPage({
  title,
  description,
  endpoint,
  kind,
  createLabel,
  fields,
  columns,
  searchKeys,
  stats,
}: {
  title: string;
  description: string;
  endpoint: string;
  kind?: string;
  createLabel?: string;
  fields?: RegisterField[];
  columns: { key: string; header: string; money?: boolean }[];
  searchKeys: string[];
  stats?: { label: string; value: (rows: Record<string, unknown>[]) => string | number }[];
}) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = kind ? `${endpoint}${endpoint.includes('?') ? '&' : '?'}kind=${kind}` : endpoint;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Could not load ${title}`);
      const nextRows = Array.isArray(data.rows) ? data.rows : Array.isArray(data.funds) ? data.funds : Array.isArray(data.accounts) ? data.accounts : [];
      setRows(nextRows);
      setBaseCurrencyCode(data.baseCurrencyCode || 'AFN');
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : `Could not load ${title}`;
      setRows([]);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, kind, title]);

  useEffect(() => {
    void load();
  }, [load]);

  const list = useListQuery({
    items: rows as (Record<string, unknown> & Record<string, unknown>)[],
    searchKeys,
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(endpoint.split('?')[0], {
        method: kind && endpoint.includes('registers') ? 'POST' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, kind: form.kind || kind }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save');
      toast.success('Saved');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell
        title={title}
        description={description}
        primaryAction={fields?.length ? { label: createLabel || 'New', onClick: () => { setForm({}); setOpen(true); } } : undefined}
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder={`Search ${title.toLowerCase()}…`}
        onResetFilters={() => list.reset()}
        loading={loading}
        columns={columns.map((column) => ({
          key: column.key,
          header: column.header,
          align: column.money ? ('right' as const) : undefined,
          render: (row: Record<string, unknown>) =>
            column.money ? money(String(row[column.key] ?? 0), String(row.currency_code ?? row.currencyCode ?? baseCurrencyCode)) : String(row[column.key] ?? '—'),
        }))}
        rows={list.rows as Record<string, unknown>[]}
        rowKey={(row, index) => String(row.id ?? index)}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage={`No ${title.toLowerCase()} yet.`}
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(stats ?? [{ label: 'Records', value: (items) => items.length }]).map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value(rows)} accent="blue" />
          ))}
        </div>
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      {fields?.length ? (
        <FormDialog open={open} title={createLabel || `New ${title}`} onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Save" submitting={saving} formId="finance-register-form" />}>
          <form id="finance-register-form" onSubmit={submit} className="space-y-3">
            {fields.map((field) =>
              field.type === 'select' ? (
                <Dropdown key={field.key} label={field.label} value={form[field.key] ?? ''} onChange={(value) => setForm((prev) => ({ ...prev, [field.key]: value }))} options={field.options ?? []} />
              ) : field.type === 'textarea' ? (
                <TextAreaField key={field.key} label={field.label} value={form[field.key] ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))} />
              ) : (
                <InputField key={field.key} label={field.label} type={field.type === 'number' || field.type === 'date' ? field.type : 'text'} value={form[field.key] ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))} />
              )
            )}
          </form>
        </FormDialog>
      ) : null}
    </>
  );
}
