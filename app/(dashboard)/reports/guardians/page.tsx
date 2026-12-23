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
    totalGuardians: number;
    withPortal: number;
    withoutPortal: number;
    multiChild: number;
    studentsWithoutGuardian: number;
  };
  rows: {
    id: string;
    full_name: string;
    phones: string;
    emails: string;
    has_portal: boolean;
    linked_students: number;
    student_names: string;
  }[];
  orphans: {
    student_id: string;
    student_name: string;
    student_code: string;
  }[];
};

export default function GuardiansReportPage() {
  const filters = useReportFilters();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(reportDataUrl('/api/reports/guardians', filters));
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Failed to load guardian report');
        if (!cancelled) {
          setData(body);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          const message = e instanceof Error ? e.message : 'Failed to load guardian report';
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
    window.location.assign(reportDataUrl(`/api/reports/guardians?format=${format}`, filters));
  };

  if (loading && !data) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Guardian Reports"
        description="Guardian links, portal access, and students without assigned guardians"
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
        <StatCard label="Total guardians" value={summary?.totalGuardians ?? '-'} accent="blue" />
        <StatCard label="With portal" value={summary?.withPortal ?? '-'} accent="green" />
        <StatCard label="Without portal" value={summary?.withoutPortal ?? '-'} accent="gold" />
        <StatCard label="Multi child" value={summary?.multiChild ?? '-'} accent="purple" />
        <StatCard
          label="Students without guardian"
          value={summary?.studentsWithoutGuardian ?? '-'}
          accent="purple"
        />
      </div>

      <SectionPanel
        title="Guardians"
        description="Guardian contact details and linked student counts"
      >
        <DataTable
          columns={[
            {
              key: 'full_name',
              header: 'Guardian',
              render: (row) => <span className="font-semibold">{row.full_name}</span>,
            },
            { key: 'linked_students', header: 'Linked students', align: 'center' },
            { key: 'student_names', header: 'Linked names' },
            { key: 'phones', header: 'Phone', render: (row) => row.phones || '-' },
            { key: 'emails', header: 'Email', render: (row) => row.emails || '-' },
            {
              key: 'has_portal',
              header: 'Portal',
              align: 'center',
              render: (row) => (
                <StatusChip
                  label={row.has_portal ? 'Enabled' : 'Disabled'}
                  tone={row.has_portal ? 'green' : 'gray'}
                />
              ),
            },
          ]}
          rows={data?.rows ?? []}
          rowKey={(row) => row.id}
          loading={loading}
          emptyMessage="No guardians found."
        />
      </SectionPanel>

      <SectionPanel
        title="Students without guardian links"
        description="Students that have no parent_students relationship"
      >
        <DataTable
          columns={[
            { key: 'student_code', header: 'Student code' },
            {
              key: 'student_name',
              header: 'Student name',
              render: (row) => <span className="font-semibold">{row.student_name}</span>,
            },
          ]}
          rows={data?.orphans ?? []}
          rowKey={(row) => row.student_id}
          loading={loading}
          emptyMessage="All students have at least one guardian link."
        />
      </SectionPanel>
    </div>
  );
}
