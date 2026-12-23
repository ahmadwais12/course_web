'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageSkeleton, DataTable, EmptyState, ErrorBanner, Filter, PageHeader, SectionPanel, StatCard } from '@/components/ports';
import { toast } from '@/components/ui/Toast';

type BranchOption = {
  id: string;
  name: string;
  parent_tenant_id: string | null;
};

type AnalyticsResponse = {
  filters: { from: string; to: string; branch_id: string | null; business_id: string | null };
  branches: BranchOption[];
  general: {
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
    newStudents: number;
    graduatedStudents: number;
    droppedStudents: number;
    suspendedStudents: number;
    transferredStudents: number;
    teachers: number;
    employees: number;
    classes: { total: number; active: number; completed: number };
    courses: number;
    revenue: number;
    outstandingFees: number;
    expenses: number | null;
    profitLoss: number | null;
  };
  academic: {
    classesPerCourse: { courseId: string; courseName: string; classes: number; students: number }[];
    studentsPerClass: { classId: string; className: string; students: number }[];
    studentsPerProgram: { name: string; students: number }[];
    studentsPerLevel: { name: string; students: number }[];
    droppedEnrollments: number;
    transferredStudents: number;
    avgAttendance: number | null;
    avgGrades: number | null;
  };
  books: {
    available: boolean;
    byBook: {
      bookId: string;
      bookName: string;
      active: number;
      completed: number;
      dropped: number;
      classesUsing: number;
      completionRate: number;
    }[];
  };
  enrollmentTrends: {
    byMonth: { month: string; enrollments: number }[];
    byDay: { day: string; enrollments: number }[];
    bySeason: { season: string; enrollments: number }[];
    byCourse: { courseId: string; name: string; count: number }[];
    byBook: { bookId: string; name: string; count: number }[];
    byProgram: { programId: string; name: string; count: number }[];
    byBranch: { branchId: string; branchName: string; enrollments: number; revenue: number; expenses: number }[];
  };
  comparison: {
    branchId: string;
    branchName: string;
    students: number;
    revenue: number;
    expenses: number;
    enrollments: number;
    graduated: number;
    dropped: number;
    retentionRate: number | null;
    utilization: number | null;
  }[];
  schedule: { available: boolean; morning: number; afternoon: number; evening: number; night: number };
  kpis: {
    retentionRate: number | null;
    completionRate: number | null;
    dropoutRate: number | null;
    enrollmentGrowthRate: number | null;
    classUtilizationRate: number | null;
    averageClassSize: number | null;
    averageStudentPerformance: number | null;
    bookRetentionRate: number | null;
    avgAttendance: number | null;
    revenuePerStudent: number | null;
  };
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function defaultFromIso() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  return from.toISOString().slice(0, 10);
}

function money(value: number | null | undefined) {
  if (value == null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function percent(value: number | null | undefined) {
  return value == null ? '—' : `${value}%`;
}

export default function BranchAnalyticsPage() {
  const [from, setFrom] = useState(defaultFromIso);
  const [to, setTo] = useState(todayIso);
  const [branchId, setBranchId] = useState('');
  const [status, setStatus] = useState('');
  const [gender, setGender] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        if (branchId) params.set('branch_id', branchId);
        if (status) params.set('status', status);
        if (gender) params.set('gender', gender);
        const res = await fetch(`/api/analytics/branches?${params.toString()}`, { cache: 'no-store' });
        const body = (await res.json()) as AnalyticsResponse | { error?: string };
        if (!res.ok) throw new Error((body as { error?: string }).error || 'Failed to load branch analytics');
        if (!cancelled) {
          setData(body as AnalyticsResponse);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load branch analytics';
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
  }, [branchId, from, to, status, gender]);

  const branchOptions = useMemo(
    () =>
      (data?.branches ?? []).map((branch) => ({
        value: branch.id,
        label: branch.name,
      })),
    [data]
  );

  const filteredBooks = useMemo(() => {
    const rows = data?.books.byBook ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.bookName.toLowerCase().includes(q));
  }, [data, search]);

  const filteredCourses = useMemo(() => {
    const rows = data?.academic.classesPerCourse ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.courseName.toLowerCase().includes(q));
  }, [data, search]);

  const showEmpty = !loading && !error && (data?.general.totalStudents ?? 0) === 0;

  if (loading && !data) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Branch Analytics"
        description="Student, academic, and financial performance across branch operations."
        pill={loading ? 'LOADING…' : 'LIVE DATA'}
        pillTone={loading ? 'neutral' : 'live'}
      />

      {error && <ErrorBanner message={error} />}

      <Filter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search course or book…"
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
          setStatus('');
          setGender('');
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
          {
            key: 'status',
            label: 'Student status',
            value: status,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'graduated', label: 'Graduated' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'transferred', label: 'Transferred' },
              { value: 'dropped', label: 'Dropped' },
            ],
            onChange: setStatus,
            placeholder: 'All statuses',
          },
          {
            key: 'gender',
            label: 'Gender',
            value: gender,
            options: [
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ],
            onChange: setGender,
            placeholder: 'All genders',
          },
        ]}
      />

      {showEmpty ? (
        <SectionPanel>
          <EmptyState
            message="No students or enrollments were found for the selected scope and date range."
          />
        </SectionPanel>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total students" value={data?.general.totalStudents ?? '—'} accent="blue" />
            <StatCard label="Active students" value={data?.general.activeStudents ?? '—'} accent="green" />
            <StatCard label="Inactive students" value={data?.general.inactiveStudents ?? '—'} accent="blue" />
            <StatCard label="New students" value={data?.general.newStudents ?? '—'} accent="purple" />
            <StatCard label="Graduated students" value={data?.general.graduatedStudents ?? '—'} accent="green" />
            <StatCard label="Dropped students" value={data?.general.droppedStudents ?? '—'} accent="gold" />
            <StatCard label="Suspended students" value={data?.general.suspendedStudents ?? '—'} accent="purple" />
            <StatCard label="Transferred students" value={data?.general.transferredStudents ?? '—'} accent="blue" />
            <StatCard label="Teachers" value={data?.general.teachers ?? '—'} accent="blue" />
            <StatCard label="Employees" value={data?.general.employees ?? '—'} accent="blue" />
            <StatCard label="Classes total" value={data?.general.classes.total ?? '—'} accent="purple" />
            <StatCard label="Classes active" value={data?.general.classes.active ?? '—'} accent="green" />
            <StatCard label="Courses" value={data?.general.courses ?? '—'} accent="blue" />
            <StatCard label="Revenue" value={money(data?.general.revenue)} accent="purple" />
            <StatCard label="Outstanding fees" value={money(data?.general.outstandingFees)} accent="gold" />
            <StatCard label="Expenses" value={money(data?.general.expenses)} accent="gold" />
            <StatCard label="Profit / Loss" value={money(data?.general.profitLoss)} accent="green" />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Retention rate" value={percent(data?.kpis.retentionRate)} accent="green" />
            <StatCard label="Completion rate" value={percent(data?.kpis.completionRate)} accent="blue" />
            <StatCard label="Dropout rate" value={percent(data?.kpis.dropoutRate)} accent="gold" />
            <StatCard label="Revenue per student" value={money(data?.kpis.revenuePerStudent)} accent="purple" />
            <StatCard label="Avg class size" value={data?.kpis.averageClassSize ?? '—'} accent="blue" />
            <StatCard
              label="Avg student performance"
              value={percent(data?.kpis.averageStudentPerformance)}
              accent="green"
            />
            <StatCard label="Book retention rate" value={percent(data?.kpis.bookRetentionRate)} accent="purple" />
            <StatCard label="Class utilization" value={percent(data?.kpis.classUtilizationRate)} accent="blue" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel title="Enrollment trend" description="Monthly enrollments in selected date range">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.enrollmentTrends.byMonth ?? []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="enrollments" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionPanel>

            <SectionPanel
              title="Branch comparison"
              description={branchId ? 'Comparison is shown when viewing all branches.' : 'Enrollments by branch'}
            >
              {branchId ? (
                <EmptyState message="Single branch selected. Clear the branch filter to compare branches." />
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.enrollmentTrends.byBranch ?? []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="branchName" tick={{ fontSize: 11 }} interval={0} angle={-18} height={54} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="enrollments" fill="#60a5fa" />
                      <Bar dataKey="revenue" fill="#34d399" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </SectionPanel>
          </div>

          {data?.comparison.length ? (
            <SectionPanel title="Branch comparison table" description="Operational and financial KPIs per branch">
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
                  {
                    key: 'utilization',
                    header: 'Utilization',
                    align: 'right',
                    render: (row) => percent(row.utilization),
                  },
                ]}
                rows={data.comparison}
                rowKey={(row) => row.branchId}
                loading={loading}
                emptyMessage="No branch comparison rows available."
              />
            </SectionPanel>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel
              title="Schedule distribution"
              description="Class schedule split by morning, afternoon, evening, and night"
            >
              {data?.schedule.available ? (
                <DataTable
                  columns={[
                    { key: 'label', header: 'Schedule', render: (row) => <span className="font-semibold">{row.label}</span> },
                    { key: 'count', header: 'Classes', align: 'right' },
                  ]}
                  rows={[
                    { id: 'morning', label: 'Morning', count: data.schedule.morning },
                    { id: 'afternoon', label: 'Afternoon', count: data.schedule.afternoon },
                    { id: 'evening', label: 'Evening', count: data.schedule.evening },
                    { id: 'night', label: 'Night', count: data.schedule.night },
                  ]}
                  rowKey={(row) => row.id}
                  loading={loading}
                  emptyMessage="No schedule information found."
                />
              ) : (
                <EmptyState message="Schedule metadata is not available for visible classes." />
              )}
            </SectionPanel>

            <SectionPanel title="Enrollment by weekday" description="Mon-Sun enrollment distribution">
              <DataTable
                columns={[
                  { key: 'day', header: 'Day', render: (row) => <span className="font-semibold">{row.day}</span> },
                  { key: 'enrollments', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.enrollmentTrends.byDay ?? []}
                rowKey={(row) => row.day}
                loading={loading}
                emptyMessage="No weekday trend available."
              />
            </SectionPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel title="Enrollment by season" description="Winter, Spring, Summer, and Autumn counts">
              <DataTable
                columns={[
                  {
                    key: 'season',
                    header: 'Season',
                    render: (row) => <span className="font-semibold">{row.season}</span>,
                  },
                  { key: 'enrollments', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.enrollmentTrends.bySeason ?? []}
                rowKey={(row) => row.season}
                loading={loading}
                emptyMessage="No seasonal trend available."
              />
            </SectionPanel>

            <SectionPanel title="Enrollment by course" description="Top course enrollment counts">
              <DataTable
                columns={[
                  {
                    key: 'name',
                    header: 'Course',
                    render: (row) => <span className="font-semibold">{row.name}</span>,
                  },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.enrollmentTrends.byCourse ?? []}
                rowKey={(row) => row.courseId}
                loading={loading}
                emptyMessage="No course trend available."
              />
            </SectionPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel title="Books performance" description="Active, completed, dropped, and completion rate">
              <DataTable
                columns={[
                  { key: 'bookName', header: 'Book', render: (row) => <span className="font-semibold">{row.bookName}</span> },
                  { key: 'active', header: 'Active', align: 'center', render: (row) => row.active },
                  { key: 'completed', header: 'Completed', align: 'center', render: (row) => row.completed },
                  { key: 'dropped', header: 'Dropped', align: 'center', render: (row) => row.dropped },
                  { key: 'classesUsing', header: 'Classes using', align: 'center', render: (row) => row.classesUsing },
                  { key: 'completionRate', header: 'Completion', align: 'right', render: (row) => `${row.completionRate}%` },
                ]}
                rows={filteredBooks}
                rowKey={(row) => row.bookId}
                loading={loading}
                emptyMessage="No book-linked enrollments found."
              />
            </SectionPanel>

            <SectionPanel title="Course breakdown" description="Classes and students by course">
              <DataTable
                columns={[
                  { key: 'courseName', header: 'Course', render: (row) => <span className="font-semibold">{row.courseName}</span> },
                  { key: 'classes', header: 'Classes', align: 'center', render: (row) => row.classes },
                  { key: 'students', header: 'Students', align: 'right', render: (row) => row.students },
                ]}
                rows={filteredCourses}
                rowKey={(row) => row.courseId}
                loading={loading}
                emptyMessage="No course enrollments found."
              />
            </SectionPanel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionPanel title="Enrollment by book" description="Top books by enrollment activity">
              <DataTable
                columns={[
                  {
                    key: 'name',
                    header: 'Book',
                    render: (row) => <span className="font-semibold">{row.name}</span>,
                  },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.enrollmentTrends.byBook ?? []}
                rowKey={(row) => row.bookId}
                loading={loading}
                emptyMessage="No book trend available."
              />
            </SectionPanel>

            <SectionPanel title="Enrollment by program" description="Top programs by enrollment activity">
              <DataTable
                columns={[
                  {
                    key: 'name',
                    header: 'Program',
                    render: (row) => <span className="font-semibold">{row.name}</span>,
                  },
                  { key: 'count', header: 'Enrollments', align: 'right' },
                ]}
                rows={data?.enrollmentTrends.byProgram ?? []}
                rowKey={(row) => row.programId}
                loading={loading}
                emptyMessage="No program trend available."
              />
            </SectionPanel>
          </div>
        </>
      )}
    </div>
  );
}
