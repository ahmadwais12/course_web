'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Building2,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  Users,
  Wallet,
} from 'lucide-react';
import AdminDashboard from '@/components/dashboards/AdminDashboard';
import BrandLogo from '@/components/BrandLogo';
import { SegmentedControl } from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

// Only the general view renders on load; the other dashboards load on demand.
const viewLoading = () => (
  <div
    className="h-64 animate-pulse rounded-2xl border border-[color-mix(in_srgb,var(--brand)_16%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_6%,var(--muted))]"
    aria-hidden
  />
);
const FinancialDashboard = dynamic(() => import('@/components/dashboards/FinancialDashboard'), {
  loading: viewLoading,
});
const StaffDashboard = dynamic(() => import('@/components/dashboards/StaffDashboard'), {
  loading: viewLoading,
});
const StudentDashboard = dynamic(() => import('@/components/dashboards/StudentDashboard'), {
  loading: viewLoading,
});
const SuperAdminDashboard = dynamic(() => import('@/components/dashboards/SuperAdminDashboard'), {
  loading: viewLoading,
});
const TeacherDashboard = dynamic(() => import('@/components/dashboards/TeacherDashboard'), {
  loading: viewLoading,
});

const VIEWS = [
  { value: 'general', label: 'General', icon: LayoutDashboard },
  { value: 'platform', label: 'Platform', icon: Building2 },
  { value: 'finance', label: 'Finance', icon: Wallet },
  { value: 'staff', label: 'Staff', icon: Users },
  { value: 'teacher', label: 'Teacher', icon: GraduationCap },
  { value: 'student', label: 'Student', icon: LineChart },
];

export default function DashboardHomePage() {
  const [view, setView] = useState('general');
  const [stats, setStats] = useState(null);
  const active = VIEWS.find((item) => item.value === view) ?? VIEWS[0];

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load dashboard stats');
        return res.json();
      })
      .then((data) => setStats(data))
      .catch((e) => {
        setStats(null);
        toast.error(e instanceof Error ? e.message : 'Failed to load dashboard stats');
      });
  }, []);

  return (
    <div className="space-y-5 animate-fade-up">
      <section
        className={cn(
          'relative overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--brand)_22%,var(--border))]',
          'bg-[radial-gradient(120%_90%_at_0%_0%,color-mix(in_srgb,var(--brand)_28%,transparent),transparent_55%),linear-gradient(160deg,color-mix(in_srgb,var(--brand)_10%,var(--card)),var(--card)_48%)]',
          'px-5 py-5 shadow-card sm:px-6 sm:py-6'
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-[color-mix(in_srgb,var(--brand)_18%,transparent)] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -start-10 h-48 w-48 rounded-full bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] blur-3xl"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--brand)_28%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_12%,var(--card))] px-3 py-1">
              <BrandLogo size={18} showName={false} />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-foreground)] dark:text-[var(--brand)]">
                Pouyan workspace
              </span>
            </div>
            <div>
              <h1 className="m-0 text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[32px]">
                Institute dashboard
              </h1>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Live overview of students, staff, finance, and operations — switch views below without
                leaving this page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--brand)_14%,transparent)] px-2.5 py-1 font-semibold text-[var(--brand-foreground)] dark:text-[var(--brand)]">
                <active.icon size={12} />
                {active.label} view
              </span>
              <span className="rounded-full border border-border px-2.5 py-1">Asia/Kabul</span>
            </div>
          </div>

          <div className="-mx-1 max-w-full overflow-x-auto px-1">
            <SegmentedControl
              value={view}
              onChange={setView}
              options={VIEWS.map(({ value, label }) => ({ value, label }))}
              className="min-w-max border-[color-mix(in_srgb,var(--brand)_20%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_8%,var(--muted))]"
            />
          </div>
        </div>
      </section>

      {view === 'general' && <AdminDashboard stats={stats} />}
      {view === 'platform' && <SuperAdminDashboard />}
      {view === 'finance' && <FinancialDashboard stats={stats} />}
      {view === 'staff' && <StaffDashboard stats={stats} />}
      {view === 'teacher' && <TeacherDashboard />}
      {view === 'student' && <StudentDashboard />}
    </div>
  );
}
