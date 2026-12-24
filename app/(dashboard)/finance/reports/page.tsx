'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dropdown, ErrorBanner, ListPageShell, StatCard } from '@/components/ports';
import { useListQuery } from '@/hooks/useListQuery';
import { money } from '@/lib/display';
import { toast } from '@/components/ui/Toast';
import { reportDataUrl, useReportFilters } from '@/components/reports/ReportWorkspace';
import { addDecimal8 } from '@/lib/money';

type Row = {
  id: string;
  code: string;
  name: string;
  type: string;
  openingDebit: string;
  openingCredit: string;
  movementDebit: string;
  movementCredit: string;
  closingDebit: string;
  closingCredit: string;
  closing: string;
};
type Report = 'trial-balance' | 'profit-loss' | 'balance-sheet' | 'cash-flow' | 'ar-aging' | 'ap-aging';
const REPORTS: Record<Report, string> = {
  'trial-balance': 'Trial Balance',
  'profit-loss': 'Income Statement',
  'balance-sheet': 'Balance Sheet',
  'cash-flow': 'Cash Flow Statement',
  'ar-aging': 'Receivable Aging',
  'ap-aging': 'Payable Aging',
};

export default function AccountingReportsPage() {
  const filters = useReportFilters();
  const [rows, setRows] = useState<Row[]>([]);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<Report>('trial-balance');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = reportDataUrl(`/api/finance/statements?report=${report === 'profit-loss' ? 'income-statement' : report}`, filters);
      const res = await fetch(endpoint);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load report');
      setRows((data.rows ?? []).map((row: Record<string, unknown>, index: number) => ({
        id: String(row.id ?? index),
        code: String(row.code ?? row.accountCode ?? ''),
        name: String(row.name ?? row.description ?? row.voucher ?? 'Line'),
        type: String(row.type ?? 'asset'),
        openingDebit: String(row.openingDebit ?? '0'),
        openingCredit: String(row.openingCredit ?? '0'),
        movementDebit: String(row.debit ?? row.movementDebit ?? '0'),
        movementCredit: String(row.credit ?? row.movementCredit ?? '0'),
        closingDebit: String(row.closingDebit ?? row.debit ?? '0'),
        closingCredit: String(row.closingCredit ?? row.credit ?? '0'),
        closing: String(row.closing ?? row.closingDebit ?? row.debit ?? '0'),
      })));
      setBaseCurrencyCode(data.baseCurrencyCode || 'AFN');
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load report';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [filters, report]);

  useEffect(() => { void load(); }, [load]);
  const visible = useMemo(() => rows.filter((row) => report === 'trial-balance' || report === 'cash-flow' || report === 'ar-aging' || report === 'ap-aging' || (report === 'profit-loss' ? ['income', 'expense'].includes(row.type) : ['asset', 'liability', 'equity'].includes(row.type))), [rows, report]);
  const list = useListQuery({ items: visible as (Row & Record<string, unknown>)[], searchKeys: ['code', 'name', 'type'] });
  const debitTotal = addDecimal8(visible.map((row) => row.closingDebit || '0'));
  const creditTotal = addDecimal8(visible.map((row) => row.closingCredit || '0'));

  return (
    <ListPageShell
      title="Accounting Reports"
      description="Trial balance, income statement, balance sheet, cash flow, and aging from posted books."
      search={list.search}
      onSearchChange={list.setSearch}
      searchPlaceholder="Search account or document…"
      filters={[]}
      onResetFilters={() => list.reset()}
      loading={loading}
      columns={[
        { key: 'code', header: 'Code' },
        { key: 'name', header: 'Account' },
        { key: 'type', header: 'Category' },
        { key: 'closingDebit', header: 'Debit', align: 'right', render: (row) => money(row.closingDebit, baseCurrencyCode) },
        { key: 'closingCredit', header: 'Credit', align: 'right', render: (row) => money(report === 'ar-aging' || report === 'ap-aging' ? row.closing : row.closingCredit, baseCurrencyCode) },
      ]}
      rows={list.rows as Row[]}
      rowKey={(row) => row.id}
      page={list.page}
      perPage={list.perPage}
      total={list.total}
      onPageChange={list.setPage}
      onPerPageChange={list.setPerPage}
      emptyMessage="No posted accounting activity for these dates."
    >
      <div className="space-y-3">
        <Dropdown label="Report" value={report} onChange={(value) => setReport(value as Report)} options={Object.entries(REPORTS).map(([value, label]) => ({ value, label }))} />
        {error && <ErrorBanner message={error} />}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatCard label="Debit / outstanding" value={money(debitTotal, baseCurrencyCode)} accent="blue" />
          <StatCard label="Credit" value={money(creditTotal, baseCurrencyCode)} accent="green" />
        </div>
      </div>
    </ListPageShell>
  );
}
