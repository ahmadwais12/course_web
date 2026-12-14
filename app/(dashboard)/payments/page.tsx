'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from '@/components/ui/Toast';
import { Dropdown, FormDialog, FormDialogFooter, InputField, ListPageShell, StatusChip, TextAreaField, statusToneFromValue } from '@/components/ports';
import { useListQuery } from '@/hooks/useListQuery';
import { daysAgo } from '@/components/dashboards/DateFilterBar';
import { money } from '@/lib/display';

type Payment = {
  id: string;
  payment_number?: string;
  amount?: number;
  currency_code?: string;
  base_amount?: number;
  payment_method?: string;
  payment_date?: string;
  payment_type?: string;
  status?: string;
};

type StudentOption = { id: string; full_name: string | null; student_code: string | null };
type InvoiceOption = { id: string; invoice_number: string; student_id: string | null; total_amount: number | null; outstanding_amount: number | null; currency_code: string | null; due_date: string | null; status: string | null };
type PaymentForm = { studentId: string; invoiceId: string; amount: string; currencyCode: string; exchangeRate: string; paymentMethod: string; paymentType: string; paymentDate: string; referenceNumber: string; notes: string };

const blankForm = (): PaymentForm => ({
  studentId: '',
  invoiceId: '',
  amount: '',
  currencyCode: 'AFN',
  exchangeRate: '1',
  paymentMethod: 'cash',
  paymentType: 'fee',
  paymentDate: new Date().toISOString().slice(0, 10),
  referenceNumber: '',
  notes: '',
});

export default function PaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(daysAgo(0));
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<PaymentForm>(blankForm);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [invoices, setInvoices] = useState<InvoiceOption[]>([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payments');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load payments');
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setItems([]);
      toast.error(e instanceof Error ? e.message : 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filterFn = useCallback(
    (item: Payment) => {
      const date = String(item.payment_date || '').slice(0, 10);
      return (
        (!status || item.status === status) &&
        (!method || item.payment_method === method) &&
        (!from || !date || date >= from) &&
        (!to || !date || date <= to)
      );
    },
    [status, method, from, to]
  );

  const list = useListQuery({
    items: items as (Payment & Record<string, unknown>)[],
    searchKeys: ['payment_number', 'payment_method', 'payment_type', 'status'],
    filterKey: `${status}|${method}|${from}|${to}`,
    filterFn: filterFn as (item: Payment & Record<string, unknown>) => boolean,
  });

  const statusOptions = useMemo(() => {
    const set = new Set(items.map((item) => item.status).filter(Boolean) as string[]);
    return [...set].map((value) => ({ value, label: value }));
  }, [items]);

  const methodOptions = useMemo(() => {
    const set = new Set(items.map((item) => item.payment_method).filter(Boolean) as string[]);
    return [...set].map((value) => ({ value, label: value.replaceAll('_', ' ') }));
  }, [items]);

  const studentOptions = useMemo(
    () => students.map((student) => ({
      value: student.id,
      label: `${student.full_name || 'Student'}${student.student_code ? ` · ${student.student_code}` : ''}`,
    })),
    [students]
  );

  const invoiceOptions = useMemo(
    () => invoices
      .filter((invoice) => invoice.student_id === form.studentId)
      .map((invoice) => ({
        value: invoice.id,
        label: `${invoice.invoice_number} · ${money(invoice.outstanding_amount ?? invoice.total_amount ?? 0, invoice.currency_code || 'AFN')} · ${invoice.status || 'pending'}`,
      })),
    [invoices, form.studentId]
  );

  const update = <K extends keyof PaymentForm>(key: K, value: PaymentForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openCreate = async () => {
    setForm(blankForm());
    setFormError(null);
    try {
      const res = await fetch('/api/finance/payment-options');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load payment options');
      setStudents(Array.isArray(data.students) ? data.students : []);
      setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
      setBaseCurrencyCode(data.baseCurrencyCode || 'AFN');
      setForm((current) => ({ ...current, currencyCode: data.baseCurrencyCode || 'AFN', exchangeRate: '1' }));
      setOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load payment options');
    }
  };

  const changeCurrency = async (currencyCode: string) => {
    update('currencyCode', currencyCode);
    if (currencyCode === baseCurrencyCode) {
      update('exchangeRate', '1');
      return;
    }
    update('exchangeRate', '');
    try {
      const params = new URLSearchParams({ from: currencyCode, to: baseCurrencyCode, date: form.paymentDate });
      const res = await fetch(`/api/finance/exchange-rates?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.rate) update('exchangeRate', String(data.rate));
    } catch {
      // The user can enter the exchange rate manually when no saved rate is available.
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!form.studentId) return setFormError('Select a student.');
    if (!/^\d{1,16}(?:\.\d{1,8})?$/.test(form.amount) || Number(form.amount) <= 0) return setFormError('Enter a positive amount with up to 8 decimal places.');
    if (!/^\d{1,16}(?:\.\d{1,8})?$/.test(form.exchangeRate) || Number(form.exchangeRate) <= 0) return setFormError('Enter a positive exchange rate with up to 8 decimal places.');

    setSaving(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: form.studentId,
          invoice_id: form.invoiceId || null,
          amount: form.amount,
          currency_code: form.currencyCode,
          exchange_rate: form.exchangeRate,
          payment_method: form.paymentMethod,
          payment_type: form.paymentType,
          payment_date: form.paymentDate,
          reference_number: form.referenceNumber || null,
          notes: form.notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record payment');
      toast.success('Payment recorded successfully.');
      setOpen(false);
      setForm(blankForm());
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to record payment';
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ListPageShell
        title="Payments"
        description="Record fee payments in AFN or USD and retain the applied exchange rate."
        primaryAction={{ label: 'Record Payment', onClick: () => void openCreate() }}
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search payment number, method…"
        dateFrom={from}
        dateTo={to}
        onDateRangeChange={({ from: nextFrom, to: nextTo }) => { setFrom(nextFrom); setTo(nextTo); }}
        onResetFilters={() => { list.reset(); setStatus(''); setMethod(''); setFrom(daysAgo(29)); setTo(daysAgo(0)); }}
        filters={[
          { key: 'status', label: 'Status', value: status, options: statusOptions, onChange: setStatus },
          { key: 'method', label: 'Method', value: method, options: methodOptions, onChange: setMethod },
        ]}
        loading={loading}
        columns={[
          { key: 'payment_number', header: 'Number' },
          { key: 'amount', header: 'Amount', align: 'right', render: (row) => money(row.amount ?? 0, row.currency_code ?? 'AFN') },
          { key: 'payment_method', header: 'Method' },
          { key: 'payment_type', header: 'Type' },
          { key: 'payment_date', header: 'Date' },
          { key: 'status', header: 'Status', render: (row) => <StatusChip label={row.status || '—'} tone={statusToneFromValue(row.status || '')} /> },
        ]}
        rows={list.rows as Payment[]}
        rowKey={(row) => row.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No payments found."
      />

      <FormDialog
        open={open}
        title="Record Student Payment"
        onClose={() => setOpen(false)}
        maxWidth="lg"
        footer={<FormDialogFooter onCancel={() => setOpen(false)} submitLabel="Record Payment" submitting={saving} formId="payment-form" />}
      >
        <form id="payment-form" onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Dropdown label="Student" required value={form.studentId} onChange={(value) => { update('studentId', value); update('invoiceId', ''); }} options={studentOptions} placeholder="Select student" />
            <Dropdown label="Invoice (optional)" value={form.invoiceId} onChange={(value) => update('invoiceId', value)} options={invoiceOptions} placeholder="No invoice selected" clearable />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField label="Amount" required type="number" min="0" step="0.00000001" value={form.amount} onChange={(event) => update('amount', event.target.value)} />
            <Dropdown label="Transaction currency" required value={form.currencyCode} onChange={changeCurrency} options={[{ value: 'AFN', label: 'AFN — Afghan Afghani' }, { value: 'USD', label: 'USD — US Dollar' }]} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField label={`Exchange rate (1 ${form.currencyCode} = ? ${baseCurrencyCode})`} required type="number" min="0" step="0.00000001" value={form.exchangeRate} onChange={(event) => update('exchangeRate', event.target.value)} disabled={form.currencyCode === baseCurrencyCode} />
            <InputField label="Payment date" required type="date" value={form.paymentDate} onChange={(event) => update('paymentDate', event.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Dropdown label="Payment method" required value={form.paymentMethod} onChange={(value) => update('paymentMethod', value)} options={[{ value: 'cash', label: 'Cash' }, { value: 'bank', label: 'Bank' }, { value: 'transfer', label: 'Bank transfer' }, { value: 'card', label: 'Card' }, { value: 'hesabpay', label: 'HesabPay' }]} />
            <Dropdown label="Payment type" required value={form.paymentType} onChange={(value) => update('paymentType', value)} options={[{ value: 'fee', label: 'Student fee' }, { value: 'registration', label: 'Registration' }, { value: 'tuition', label: 'Tuition' }, { value: 'other', label: 'Other' }]} />
          </div>
          <InputField label="Reference number" value={form.referenceNumber} onChange={(event) => update('referenceNumber', event.target.value)} placeholder="Receipt / bank reference" />
          <TextAreaField label="Notes" value={form.notes} onChange={(event) => update('notes', event.target.value)} />
          <p className="text-xs text-muted-foreground">AFN is displayed without decimal digits; USD is displayed with two decimal digits. Both currencies retain up to 8 decimal places in the database.</p>
          {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
        </form>
      </FormDialog>
    </>
  );
}
