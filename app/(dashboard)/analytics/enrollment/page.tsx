'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageSkeleton, DataTable, EmptyState, ErrorBanner, Filter, PageHeader, SectionPanel, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';

type BranchOption = { id: string; name: string; parent_tenant_id: string | null };
type CountRow = { name: string; count: number };

type EnrollmentAnalyticsResponse = {
  filters: { from: string; to: string; branch_id: string | null };
  branches?: BranchOption[];
  byMonth: { month: string; enrollments: number }[];
  byDay: { day: string; enrollments: number }[];
  bySeason: { season: string; enrollments: number }[];
  byYear: { year: string; enrollments: number }[];
  byBranch: { branchId: string; branchName: string; enrollments: number }[];
  byCourse: { courseId: string; name: string; count: number }[];
  byBook: { bookId: string; name: string; count: number }[];
  byProgram: { programId: string; name: string; count: number }[];
  growth: { thisMonth: number; lastMonth: number; change: number; changeRate: number | null };
  topMonth: { month: string; enrollments: number } | null;
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function defaultFromIso() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  return from.toISOString().slice(0, 10);
}

export default function EnrollmentAnalyticsPage() {
  const [from, setFrom] = useState(defaultFromIso);
  const [to, setTo] = useState(todayIso);
  const [branchId, setBranchId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<EnrollmentAnalyticsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        if (branchId) params.set('branch_id', branchId);
        const res = await fetch(`/api/analytics/enrollment?${params.toString()}`, { cache: 'no-store' });
        const body = (await res.json()) as EnrollmentAnalyticsResponse | { error?: string };
        if (!res.ok) throw new Error((body as { error?: string }).error || 'Failed to load enrollment analytics');
        if (!cancelled) {
          setData(body as EnrollmentAnalyticsResponse);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load enrollment analytics';
          setError(message);
          setData(null);
          toast.error(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [branchId, from, to]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = data?.byCourse ?? [];
    if (!q) return rows;
    return rows.filter((row) => row.name.toLowerCase().includes(q));
  }, [data, search]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = data?.byBook ?? [];
    if (!q) return rows;
    return rows.filter((row) => row.name.toLowerCase().includes(q));
  }, [data, search]);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = data?.byProgram ?? [];
    if (!q) return rows;
    return rows.filter((row) => row.name.toLowerCase().includes(q));
  }, [data, search]);

  const branchOptions = useMemo(
    () => (data?.branches ?? []).map((branch) => ({ value: branch.id, label: branch.name })),
    [data]
  );

  const totalEnrollments = (data?.byMonth ?? []).reduce((sum, row) => sum + row.enrollments, 0);
  const dayPeak = [...(data?.byDay ?? [])].sort((a, b) => b.enrollments - a.enrollments)[0] ?? null;
  const seasonPeak = [...(data?.bySeason ?? [])].sort((a, b) => b.enrollments - a.enrollments)[0] ?? null;
  const branchPeak = [...(data?.byBranch ?? [])].sort((a, b) => b.enrollments - a.enrollments)[0] ?? null;
  const showEmpty = !loading && !error && totalEnrollments === 0;

  if (loading && !data) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Enrollment Analytics"
        description="Enrollment activity across time periods, branches, and academic entities."
        pill={loading ? 'LOADING…' : 'LIVE DATA'}
        pillTone={loading ? 'neutral' : 'live'}
      />

      {error && <ErrorBanner message={error} />}

      <Filter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search course, book, or program…"
        dateFrom={from}
        dateTo={to}
        onDateRangeChange={({ from: nextFrom, to: nextTo }) => {
          setFrom(nextFrom);
          setTo(nextTo);
        }}
        onReset={() => {
          setFrom(defaultFromIso());
          setTo(todayIso());
          setBranchId('');
          setSearch('');
        }}
        filters={[
          {
            key: 'branch',
            label: 'Branch',
            value: branchId,
            options: branchOptions,
            onChange: setBranchId,
            placeholder: 'All visible branches',
          },
        ]}
      />

      {showEmpty ? (
        <SectionPanel>
          <EmptyState message="No enrollment records were found for this range and scope." />
        </SectionPanel>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard label="Total enrollments" value={totalEnrollments} accent="blue" />
            <StatCard label="This month" value={data?.growth.thisMonth ?? '—'} accent="green" />
            <StatCard label="Last month" value={data?.growth.lastMonth ?? '—'} accent="gold" />
            <StatCard
              label="Growth rate"
              value={data?.growth.changeRate == null ? '—' : `${data.growth.changeRate}%`}
              accent="purple"
            />
            <StatCard
              label="Top month"
              value={data?.topMonth ? `${data.topMonth.month} (${data.topMonth.enrollments})` : '—'}
              accent="blue"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel title="Enrollment by month" description="Monthly enrollment totals">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.byMonth ?? []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="enrollments" fill="#60a5fa" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionPanel>

            <SectionPanel title="Enrollment by branch" description="Branch-level enrollment counts in range">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.byBranch ?? []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="branchName" tick={{ fontSize: 11 }} interval={0} angle={-18} height={54} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="enrollments" fill="#34d399" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <SectionPanel title="By day" description={dayPeak ? `Peak: ${dayPeak.day}` : 'Mon-Sun distribution'}>
              <DataTable
                columns={[
                  { key: 'day', header: 'Day', render: (row) => <span className="font-semibold">{row.day}</span> },
                  { key: 'enrollments', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.byDay ?? []}
                rowKey={(row) => row.day}
                loading={loading}
                emptyMessage="No weekday data."
              />
            </SectionPanel>

            <SectionPanel
              title="By season"
              description={seasonPeak ? `Peak: ${seasonPeak.season}` : 'Seasonal enrollment distribution'}
            >
              <DataTable
                columns={[
                  {
                    key: 'season',
                    header: 'Season',
                    render: (row) => <span className="font-semibold">{row.season}</span>,
                  },
                  { key: 'enrollments', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.bySeason ?? []}
                rowKey={(row) => row.season}
                loading={loading}
                emptyMessage="No seasonal data."
              />
            </SectionPanel>

            <SectionPanel
              title="By year"
              description={branchPeak ? `Top branch: ${branchPeak.branchName}` : 'Yearly enrollment totals'}
            >
              <DataTable
                columns={[
                  { key: 'year', header: 'Year', render: (row) => <span className="font-semibold">{row.year}</span> },
                  { key: 'enrollments', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.byYear ?? []}
                rowKey={(row) => row.year}
                loading={loading}
                emptyMessage="No yearly data."
              />
            </SectionPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <SectionPanel title="Top courses" description="Most enrolled courses">
              <DataTable
                columns={[
                  { key: 'name', header: 'Course', render: (row) => <span className="font-semibold">{row.name}</span> },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={filteredCourses as CountRow[]}
                rowKey={(row) => row.name}
                loading={loading}
                emptyMessage="No course data."
              />
            </SectionPanel>

            <SectionPanel title="Top books" description="Most enrolled books">
              <DataTable
                columns={[
                  { key: 'name', header: 'Book', render: (row) => <span className="font-semibold">{row.name}</span> },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={filteredBooks as CountRow[]}
                rowKey={(row) => row.name}
                loading={loading}
                emptyMessage="No book data."
              />
            </SectionPanel>

            <SectionPanel title="Top programs" description="Most enrolled programs">
              <DataTable
                columns={[
                  {
                    key: 'name',
                    header: 'Program',
                    render: (row) => <span className="font-semibold">{row.name}</span>,
                  },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={filteredPrograms as CountRow[]}
                rowKey={(row) => row.name}
                loading={loading}
                emptyMessage="No program data."
              />
            </SectionPanel>
          </div>
        </>
      )}
    </div>
  );
}
