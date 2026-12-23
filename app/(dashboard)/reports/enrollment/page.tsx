'use client';

import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import {
  PageSkeleton,  DataTable,
  ErrorBanner,
  PageHeader,
  PortButton,
  SectionPanel,
  StatCard,
  StatusChip,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { reportDataUrl, useReportFilters } from '@/components/reports/ReportWorkspace';

type ReportData = {
  summary: {
    total: number;
    active: number;
    completed: number;
    withdrawn: number;
    suspended: number;
  };
  periodComparison: {
    current: number;
    previous: number;
    change: number;
  } | null;
  rows: {
    id: string;
    student_id: string | null;
    student_name: string;
    student_code: string;
    class_name: string;
    branch_id: string | null;
    enrollment_date: string;
    status: string;
  }[];
  byMonth: {
    key: string;
    label: string;
    total: number;
    active: number;
    completed: number;
    withdrawn: number;
    suspended: number;
  }[];
};

const STATUS_TONE: Record<string, 'green' | 'gray' | 'gold' | 'purple'> = {
  active: 'green',
  completed: 'gray',
  withdrawn: 'purple',
  suspended: 'gold',
};

export default function EnrollmentReportPage() {
  const filters = useReportFilters();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(reportDataUrl('/api/reports/enrollment', filters));
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Failed to load enrollment report');
        if (!cancelled) {
          setData(body);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          const message = e instanceof Error ? e.message : 'Failed to load enrollment report';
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
    window.location.assign(reportDataUrl(`/api/reports/enrollment?format=${format}`, filters));
  };

  if (loading && !data) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Enrollment Reports"
        description="Enrollment statuses, period comparison, and monthly trends"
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Total" value={summary?.total ?? '-'} accent="blue" />
        <StatCard label="Active" value={summary?.active ?? '-'} accent="green" />
        <StatCard label="Completed" value={summary?.completed ?? '-'} accent="gold" />
        <StatCard label="Withdrawn" value={summary?.withdrawn ?? '-'} accent="purple" />
        <StatCard label="Suspended" value={summary?.suspended ?? '-'} accent="purple" />
      </div>

      {data?.periodComparison && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <StatCard label="Current period" value={data.periodComparison.current} accent="blue" />
          <StatCard label="Previous period" value={data.periodComparison.previous} accent="gold" />
          <StatCard label="Change" value={data.periodComparison.change} accent="green" />
        </div>
      )}

      <SectionPanel title="Enrollment rows" description="Filtered student enrollment records">
        <DataTable
          columns={[
            { key: 'enrollment_date', header: 'Date' },
            {
              key: 'status',
              header: 'Status',
              align: 'center',
              render: (row) => (
                <StatusChip
                  label={row.status}
                  tone={STATUS_TONE[row.status] ?? 'gray'}
                  className="capitalize"
                />
              ),
            },
            { key: 'student_code', header: 'Student code' },
            {
              key: 'student_name',
              header: 'Student name',
              render: (row) => <span className="font-semibold">{row.student_name}</span>,
            },
            { key: 'class_name', header: 'Class' },
            { key: 'branch_id', header: 'Branch', render: (row) => row.branch_id ?? '-' },
          ]}
          rows={data?.rows ?? []}
          rowKey={(row) => row.id}
          loading={loading}
          emptyMessage="No enrollment records found."
        />
      </SectionPanel>

      <SectionPanel title="Monthly trend" description="Enrollment counts over the last six months">
        <DataTable
          columns={[
            { key: 'label', header: 'Month', render: (row) => <span className="font-semibold">{row.label}</span> },
            { key: 'total', header: 'Total', align: 'center' },
            { key: 'active', header: 'Active', align: 'center' },
            { key: 'completed', header: 'Completed', align: 'center' },
            { key: 'withdrawn', header: 'Withdrawn', align: 'center' },
            { key: 'suspended', header: 'Suspended', align: 'center' },
          ]}
          rows={data?.byMonth ?? []}
          rowKey={(row) => row.key}
          loading={loading}
          emptyMessage="No monthly trend data available."
        />
      </SectionPanel>
    </div>
  );
}
