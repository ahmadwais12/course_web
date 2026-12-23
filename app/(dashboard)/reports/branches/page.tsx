'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { PageSkeleton, DataTable, ErrorBanner, PageHeader, PortButton, SectionPanel, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { money } from '@/lib/display';
import { reportDataUrl, useReportFilters } from '@/components/reports/ReportWorkspace';

type ReportData = {
  summary: {
    branches: number;
    students: number;
    enrollments: number;
    revenue: number;
    expenses: number;
    graduated: number;
    dropped: number;
  };
  rows: {
    branchId: string;
    branchName: string;
    students: number;
    enrollments: number;
    revenue: number;
    expenses: number;
    graduated: number;
    dropped: number;
    retentionRate: number | null;
  }[];
  byMonth: { month: string; enrollments: number; revenue: number }[];
};

function percent(value: number | null | undefined) {
  return value == null ? '—' : `${value}%`;
}

export default function BranchReportPage() {
  const filters = useReportFilters();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(reportDataUrl('/api/reports/branches', filters));
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Failed to load branch report');
        if (!cancelled) {
          setData(body);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          const message = e instanceof Error ? e.message : 'Failed to load branch report';
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const summary = data?.summary;
  const exportFile = (format: 'xlsx' | 'pdf') => {
    window.location.assign(reportDataUrl(`/api/reports/branches?format=${format}`, filters));
  };

  const rows = useMemo(() => data?.rows ?? [], [data]);

  if (loading && !data) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Branch Reports"
        description="Branch-level student, enrollment, and financial performance."
        pill={loading ? 'LOADING...' : 'LIVE DATA'}
        pillTone={loading ? 'neutral' : 'live'}
        actions={
          <div className="flex items-center gap-2">
            <PortButton variant="secondary" onClick={() => exportFile('xlsx')}>
              <FileSpreadsheet size={16} />
              Export Excel
            </PortButton>
            <PortButton variant="secondary" onClick={() => exportFile('pdf')}>
              <FileText size={16} />
              Export PDF
            </PortButton>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Branches" value={summary?.branches ?? '-'} accent="blue" />
        <StatCard label="Students" value={summary?.students ?? '-'} accent="green" />
        <StatCard label="Enrollments" value={summary?.enrollments ?? '-'} accent="purple" />
        <StatCard label="Graduated" value={summary?.graduated ?? '-'} accent="blue" />
        <StatCard label="Dropped" value={summary?.dropped ?? '-'} accent="gold" />
        <StatCard label="Revenue" value={summary ? money(summary.revenue) : '—'} accent="green" />
        <StatCard label="Expenses" value={summary ? money(summary.expenses) : '—'} accent="gold" />
        <StatCard
          label="Net"
          value={summary ? money(summary.revenue - summary.expenses) : '—'}
          accent="purple"
        />
      </div>

      <SectionPanel title="Branch breakdown" description="Per-branch summary metrics">
        <DataTable
          columns={[
            {
              key: 'branchName',
              header: 'Branch',
              render: (row) => <span className="font-semibold">{row.branchName}</span>,
            },
            { key: 'students', header: 'Students', align: 'center' },
            { key: 'enrollments', header: 'Enrollments', align: 'center' },
            { key: 'graduated', header: 'Graduated', align: 'center' },
            { key: 'dropped', header: 'Dropped', align: 'center' },
            { key: 'revenue', header: 'Revenue', align: 'right', render: (row) => money(row.revenue) },
            { key: 'expenses', header: 'Expenses', align: 'right', render: (row) => money(row.expenses) },
            {
              key: 'retentionRate',
              header: 'Retention',
              align: 'right',
              render: (row) => percent(row.retentionRate),
            },
          ]}
          rows={rows}
          rowKey={(row) => row.branchId}
          loading={loading}
          emptyMessage="No branch data found."
        />
      </SectionPanel>

      <SectionPanel title="Monthly trend" description="Enrollment and revenue by month">
        <DataTable
          columns={[
            { key: 'month', header: 'Month', render: (row) => <span className="font-semibold">{row.month}</span> },
            { key: 'enrollments', header: 'Enrollments', align: 'center' },
            { key: 'revenue', header: 'Revenue', align: 'right', render: (row) => money(row.revenue) },
          ]}
          rows={data?.byMonth ?? []}
          rowKey={(row) => row.month}
          loading={loading}
          emptyMessage="No monthly trend data available."
        />
      </SectionPanel>
    </div>
  );
}
