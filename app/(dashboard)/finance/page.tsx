'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Dropdown, ErrorBanner, InputField, PageHeader, PortButton, SectionPanel, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { money } from '@/lib/display';

type Dashboard = {
  baseCurrencyCode: string;
  kpis: Record<string, string>;
  recent: { id: string; journal_no: string | null; journal_date: string; description: string | null; total_debit: string | number | null }[];
  expenseBreakdown: { category: string; amount: string }[];
  monthly: { month: string; income: string; expenses: string }[];
};

export default function FinanceDashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState('COURSE_CENTER');
  const [setup, setSetup] = useState<{ accountCount: number } | null>(null);
  const [from, setFrom] = useState(`${new Date().getFullYear()}-01-01`);
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));

  const load = useCallback(async () => {
    try {
      const [dash, init] = await Promise.all([fetch(`/api/finance/dashboard?from=${from}&to=${to}`), fetch('/api/finance/initialize')]);
      const dashJson = await dash.json();
      const initJson = await init.json();
      if (!dash.ok) throw new Error(dashJson.error || 'Could not load finance dashboard');
      setData(dashJson);
      setSetup(initJson);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load finance dashboard';
      setError(message);
      toast.error(message);
    }
  }, [from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  const initialize = async () => {
    try {
      const res = await fetch('/api/finance/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not initialize accounting');
      toast.success(`Accounting initialized with ${json.totalAccounts} accounts`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not initialize accounting');
    }
  };

  const currency = data?.baseCurrencyCode || 'AFN';
  return (
    <div className="space-y-4">
      <PageHeader title="Finance Dashboard" description="Live institutional revenue, expenses, cash, receivables, and recent journals." />
      {error && <ErrorBanner message={error} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <InputField label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <InputField label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      {setup && setup.accountCount < 50 ? (
        <SectionPanel title="Initialize accounting">
          <p className="mb-3 text-sm text-muted-foreground">Seed the professional chart of accounts, mappings, currencies, funds, and cash/bank ledgers for this institution.</p>
          <div className="flex flex-wrap gap-2">
            <Dropdown
              label="Accounting template"
              value={template}
              onChange={setTemplate}
              options={[
                { value: 'COURSE_CENTER', label: 'Course Center' },
                { value: 'PRIVATE_INSTITUTE', label: 'Private Institute' },
                { value: 'SCHOOL_ACADEMIC', label: 'School' },
                { value: 'COLLEGE_INSTITUTE', label: 'College' },
                { value: 'MADRASA', label: 'Madrasa' },
              ]}
            />
            <PortButton onClick={() => void initialize()}>Initialize template</PortButton>
          </div>
        </SectionPanel>
      ) : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Revenue" value={money(data?.kpis.revenue ?? 0, currency)} accent="green" />
        <StatCard label="Expenses" value={money(data?.kpis.expenses ?? 0, currency)} accent="gold" />
        <StatCard label="Net result" value={money(data?.kpis.net ?? 0, currency)} accent="blue" />
        <StatCard label="Cash" value={money(data?.kpis.cash ?? 0, currency)} accent="blue" />
        <StatCard label="Bank" value={money(data?.kpis.bank ?? 0, currency)} accent="purple" />
        <StatCard label="Receivables" value={money(data?.kpis.receivables ?? 0, currency)} accent="gold" />
        <StatCard label="Payables" value={money(data?.kpis.payables ?? 0, currency)} accent="purple" />
        <StatCard label="Collection rate" value={`${data?.kpis.collectionRate ?? 0}%`} accent="green" />
      </div>
      <SectionPanel title="Monthly income and expenses">
        <div className="space-y-2">
          {(data?.monthly ?? []).map((row) => (
            <div key={row.month} className="flex justify-between text-sm">
              <span>{row.month}</span>
              <span>{money(row.income, currency)} / {money(row.expenses, currency)}</span>
            </div>
          ))}
          {!data?.monthly?.length ? <p className="text-sm text-muted-foreground">No posted monthly activity yet.</p> : null}
        </div>
      </SectionPanel>
      <SectionPanel title="Expense breakdown">
        <div className="space-y-2">
          {(data?.expenseBreakdown ?? []).map((row) => (
            <div key={row.category} className="flex justify-between text-sm">
              <span>{row.category}</span>
              <span>{money(row.amount, currency)}</span>
            </div>
          ))}
        </div>
      </SectionPanel>
      <SectionPanel title="Recent journals">
        <div className="space-y-2">
          {(data?.recent ?? []).map((row) => (
            <div key={row.id} className="flex justify-between text-sm">
              <span>{row.journal_no} · {row.description}</span>
              <span>{money(row.total_debit ?? 0, currency)}</span>
            </div>
          ))}
          {!data?.recent?.length ? <p className="text-sm text-muted-foreground">No posted journals yet.</p> : null}
        </div>
      </SectionPanel>
      <div className="flex flex-wrap gap-2">
        <Link href="/finance/chart-of-accounts"><PortButton variant="secondary">Chart of Accounts</PortButton></Link>
        <Link href="/finance/journals"><PortButton variant="secondary">Journal Entries</PortButton></Link>
        <Link href="/finance/mappings"><PortButton variant="secondary">Account Mapping</PortButton></Link>
        <Link href="/finance/reports"><PortButton variant="secondary">Reports</PortButton></Link>
      </div>
    </div>
  );
}
