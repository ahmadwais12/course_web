'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Dropdown, ErrorBanner, FormDialog, FormDialogFooter, InputField, ListPageShell, PortButton, StatCard, StatusChip } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { dateLabel, money } from '@/lib/display';

type InvoiceRow = {
  id: string;
  invoice_number: string;
  studentName: string;
  total_amount: string | number | null;
  outstanding_amount: string | number | null;
  currency_code: string | null;
  exchange_rate: string | number | null;
  status: string | null;
  issue_date: string | null;
  due_date: string | null;
  description: string | null;
};

export default function InvoicesPage() {
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [students, setStudents] = useState<{ value: string; label: string }[]>([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [creditOpen, setCreditOpen] = useState<InvoiceRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ studentId: '', amount: '', discountAmount: '0', taxAmount: '0', currencyCode: 'AFN', exchangeRate: '1', issueDate: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), description: 'Tuition invoice', revenueCode: '4010', deferred: 'no' });
  const [credit, setCredit] = useState({ amount: '', reason: 'Credit note', scholarship: 'no' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/finance/invoices');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load invoices');
      setRows(data.rows ?? []);
      setStudents((data.students ?? []).map((row: { id: string; full_name: string | null; student_code: string | null }) => ({ value: row.id, label: `${row.full_name ?? 'Student'}${row.student_code ? ` · ${row.student_code}` : ''}` })));
      setBaseCurrencyCode(data.baseCurrencyCode || 'AFN');
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load invoices';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const list = useListQuery({ items: rows as (InvoiceRow & Record<string, unknown>)[], searchKeys: ['invoice_number', 'studentName', 'status'] });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/finance/invoices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, deferred: form.deferred === 'yes' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create invoice');
      toast.success('Invoice created');
      setOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not create invoice');
    } finally {
      setSaving(false);
    }
  };

  const saveCredit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!creditOpen) return;
    setSaving(true);
    try {
      const res = await fetch('/api/finance/invoices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'credit-note', invoiceId: creditOpen.id, amount: credit.amount, reason: credit.reason, scholarship: credit.scholarship === 'yes' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post credit note');
      toast.success('Credit note posted');
      setCreditOpen(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not post credit note');
    } finally {
      setSaving(false);
    }
  };

  const printInvoice = (row: InvoiceRow) => {
    const popup = window.open('', '_blank', 'width=720,height=900');
    if (!popup) return;
    popup.document.write(`<html><head><title>${row.invoice_number}</title></head><body style="font-family:sans-serif;padding:24px"><h1>Invoice ${row.invoice_number}</h1><p>Student: ${row.studentName}</p><p>Issued: ${row.issue_date ?? ''}</p><p>Due: ${row.due_date ?? ''}</p><p>Amount: ${money(row.total_amount ?? 0, row.currency_code || baseCurrencyCode)}</p><p>Outstanding: ${money(row.outstanding_amount ?? 0, row.currency_code || baseCurrencyCode)}</p><p>Exchange rate: ${row.exchange_rate ?? 1}</p><p>${row.description ?? ''}</p></body></html>`);
    popup.document.close();
    popup.print();
  };

  return (
    <>
      <ListPageShell title="Invoices and Credit Notes" description="Issue student invoices in AFN or USD, print them, and post credit notes." primaryAction={{ label: 'New Invoice', onClick: () => setOpen(true) }} search={list.search} onSearchChange={list.setSearch} searchPlaceholder="Search invoice or student…" loading={loading} columns={[
        { key: 'invoice_number', header: 'Invoice' },
        { key: 'studentName', header: 'Student' },
        { key: 'issue_date', header: 'Issued', render: (row) => dateLabel(row.issue_date) },
        { key: 'total_amount', header: 'Total', align: 'right', render: (row) => money(row.total_amount ?? 0, row.currency_code || baseCurrencyCode) },
        { key: 'outstanding_amount', header: 'Outstanding', align: 'right', render: (row) => money(row.outstanding_amount ?? 0, row.currency_code || baseCurrencyCode) },
        { key: 'status', header: 'Status', render: (row) => <StatusChip label={row.status || 'pending'} tone={row.status === 'paid' ? 'green' : 'gold'} /> },
        { key: 'actions', header: 'Actions', align: 'right', render: (row) => (
          <div className="flex justify-end gap-2">
            <PortButton variant="secondary" onClick={() => printInvoice(row)}>Print</PortButton>
            <PortButton variant="secondary" onClick={() => { setCreditOpen(row); setCredit({ amount: String(row.outstanding_amount ?? ''), reason: 'Credit note', scholarship: 'no' }); }}>Credit note</PortButton>
          </div>
        ) },
      ]} rows={list.rows as InvoiceRow[]} rowKey={(row) => row.id} page={list.page} perPage={list.perPage} total={list.total} onPageChange={list.setPage} onPerPageChange={list.setPerPage} emptyMessage="No invoices yet.">
        <StatCard label="Invoices" value={rows.length} accent="blue" />
        {error && <ErrorBanner message={error} />}
      </ListPageShell>
      <FormDialog open={open} title="New Invoice" onClose={() => setOpen(false)} footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Create Invoice" submitting={saving} formId="invoice-form" />}>
        <form id="invoice-form" onSubmit={save} className="space-y-3">
          <Dropdown label="Student" value={form.studentId} onChange={(value) => setForm((prev) => ({ ...prev, studentId: value }))} options={students} />
          <InputField label="Amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
          <InputField label="Discount" value={form.discountAmount} onChange={(e) => setForm((prev) => ({ ...prev, discountAmount: e.target.value }))} />
          <InputField label="Tax" value={form.taxAmount} onChange={(e) => setForm((prev) => ({ ...prev, taxAmount: e.target.value }))} />
          <Dropdown label="Currency" value={form.currencyCode} onChange={(value) => setForm((prev) => ({ ...prev, currencyCode: value, exchangeRate: value === baseCurrencyCode ? '1' : prev.exchangeRate }))} options={[{ value: 'AFN', label: 'AFN' }, { value: 'USD', label: 'USD' }]} />
          <InputField label="Exchange rate" value={form.exchangeRate} onChange={(e) => setForm((prev) => ({ ...prev, exchangeRate: e.target.value }))} />
          <InputField label="Issue date" type="date" value={form.issueDate} onChange={(e) => setForm((prev) => ({ ...prev, issueDate: e.target.value }))} />
          <InputField label="Due date" type="date" value={form.dueDate} onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))} />
          <InputField label="Description" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
          <Dropdown label="Recognition" value={form.deferred} onChange={(value) => setForm((prev) => ({ ...prev, deferred: value }))} options={[{ value: 'no', label: 'Earned now' }, { value: 'yes', label: 'Deferred tuition' }]} />
        </form>
      </FormDialog>
      <FormDialog open={Boolean(creditOpen)} title="Credit note" onClose={() => setCreditOpen(null)} footer={<FormDialogFooter onCancel={() => setCreditOpen(null)} submitLabel="Post credit note" submitting={saving} formId="credit-form" />}>
        <form id="credit-form" onSubmit={saveCredit} className="space-y-3">
          <InputField label="Amount" value={credit.amount} onChange={(e) => setCredit((prev) => ({ ...prev, amount: e.target.value }))} />
          <InputField label="Reason" value={credit.reason} onChange={(e) => setCredit((prev) => ({ ...prev, reason: e.target.value }))} />
          <Dropdown label="Type" value={credit.scholarship} onChange={(value) => setCredit((prev) => ({ ...prev, scholarship: value }))} options={[{ value: 'no', label: 'Student discount' }, { value: 'yes', label: 'Scholarship' }]} />
        </form>
      </FormDialog>
    </>
  );
}
