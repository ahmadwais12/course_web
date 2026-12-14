'use client';

import { useCallback, useEffect, useState } from 'react';
import { ErrorBanner, InputField, PortButton, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';

type RateRow = {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: string | number;
  effective_date: string;
  source: string | null;
  notes: string | null;
  created_at: string;
};

const CURRENCIES = [
  { value: 'AFN', label: 'AFN — Afghan Afghani' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'PKR', label: 'PKR — Pakistani Rupee' },
  { value: 'INR', label: 'INR — Indian Rupee' },
];

export default function ExchangeRatesPage() {
  const [rows, setRows] = useState<RateRow[]>([]);
  const [baseCurrency, setBaseCurrency] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fromCurrency: 'USD',
    toCurrency: 'AFN',
    rate: '',
    effectiveDate: new Date().toISOString().slice(0, 10),
    source: 'Manual rate',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/finance/exchange-rates', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load exchange rates');
      setRows(Array.isArray(data.rows) ? data.rows : []);
      setBaseCurrency(data.baseCurrencyCode || 'AFN');
      setError(null);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not load exchange rates';
      setError(message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/finance/exchange-rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save exchange rate');
      toast.success('Exchange rate saved');
      setForm((current) => ({ ...current, rate: '', notes: '' }));
      await load();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not save exchange rate');
    } finally {
      setSaving(false);
    }
  };

  const latest = rows[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Finance settings</p>
          <h1 className="text-2xl font-bold tracking-tight">Currencies & Exchange Rates</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Maintain dated exchange rates for transactions and reports. A rate means one unit of the
            From currency equals the entered amount in the To currency.
          </p>
        </div>
        <span className="rounded-full border px-3 py-1 text-sm">Base currency: {baseCurrency}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Saved exchange rates" value={rows.length} accent="blue" />
        <StatCard label="Base currency" value={baseCurrency} accent="green" />
        <StatCard label="Latest rate" value={latest ? `1 ${latest.from_currency} = ${latest.rate} ${latest.to_currency}` : 'Not set'} accent="gold" />
      </div>

      {error && <ErrorBanner message={error} />}

      <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold">Add / update exchange rate</h2>
        <p className="mt-1 text-sm text-muted-foreground">USD and AFN are preselected. Rates are stored with eight decimal places of precision.</p>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">From currency</span>
            <select className="h-10 w-full rounded-lg border bg-background px-3" value={form.fromCurrency} onChange={(event) => setForm({ ...form, fromCurrency: event.target.value })}>
              {CURRENCIES.map((currency) => <option key={currency.value} value={currency.value}>{currency.label}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">To currency</span>
            <select className="h-10 w-full rounded-lg border bg-background px-3" value={form.toCurrency} onChange={(event) => setForm({ ...form, toCurrency: event.target.value })}>
              {CURRENCIES.map((currency) => <option key={currency.value} value={currency.value}>{currency.label}</option>)}
            </select>
          </label>
          <InputField label="Exchange rate" type="number" min="0" step="0.00000001" required value={form.rate} onChange={(event) => setForm({ ...form, rate: event.target.value })} placeholder="e.g. 70.25000000" />
          <InputField label="Effective date" type="date" required value={form.effectiveDate} onChange={(event) => setForm({ ...form, effectiveDate: event.target.value })} />
          <InputField label="Rate source" value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} placeholder="Manual, bank, central bank..." />
          <InputField label="Notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Optional notes" />
          <div className="sm:col-span-2 xl:col-span-3 flex justify-end">
            <PortButton type="submit" disabled={saving || loading}>{saving ? 'Saving...' : 'Save exchange rate'}</PortButton>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="border-b px-4 py-4 sm:px-6">
          <h2 className="font-semibold">Exchange-rate history</h2>
          <p className="text-sm text-muted-foreground">Rates are tenant-specific and date-aware. Saving the same pair and date updates that record.</p>
        </div>
        {loading ? <div className="p-8 text-center text-sm text-muted-foreground">Loading rates...</div> : rows.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No exchange rates have been entered yet.</div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-muted/50 text-left text-muted-foreground"><tr><th className="px-4 py-3">Currency pair</th><th className="px-4 py-3 text-right">Rate</th><th className="px-4 py-3">Effective date</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Notes</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.id} className="border-t"><td className="px-4 py-3 font-medium">1 {row.from_currency} = {row.to_currency}</td><td className="px-4 py-3 text-right tabular-nums">{Number(row.rate).toFixed(8)}</td><td className="px-4 py-3">{row.effective_date}</td><td className="px-4 py-3">{row.source || '—'}</td><td className="px-4 py-3">{row.notes || '—'}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
