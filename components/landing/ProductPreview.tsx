import {
  BarChart3,
  Bell,
  CalendarCheck2,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  Search,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';
import { BusinessAvatar } from '@/components/landing/BusinessCard';
import type { PublicBusinessOption } from '@/lib/public-business';
import type { PlatformStats } from '@/lib/landing-content';
import type { PublicPlan } from '@/lib/public-plans';

const SIDEBAR = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Students', icon: Users },
  { label: 'Attendance', icon: CalendarCheck2 },
  { label: 'Academics', icon: GraduationCap },
  { label: 'Finance', icon: Wallet },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
];

function intervalLabel(plan: PublicPlan) {
  if (plan.billing_interval === 'lifetime') return 'one-time';
  if (plan.billing_interval === 'yearly') return 'year';
  if (plan.billing_interval === 'monthly') return 'month';
  if (plan.duration_months) return `${plan.duration_months} mo`;
  return plan.billing_interval;
}

/** Decorative product window built from real platform data — never invented metrics. */
export default function ProductPreview({
  stats,
  businesses,
  plans,
}: {
  stats: PlatformStats;
  businesses: PublicBusinessOption[];
  plans: PublicPlan[];
}) {
  const rows = businesses.slice(0, 4);
  const kpis = [
    { label: 'Students', value: stats.students },
    { label: 'Programs', value: stats.programs },
    { label: 'Classes', value: stats.classes },
  ];

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-8 -bottom-10 -top-4 rounded-[2rem] bg-gradient-to-b from-[var(--mkt-accent)]/25 via-[var(--mkt-accent)]/5 to-transparent blur-2xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-float md:rounded-[1.75rem]">
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-4 py-3">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="mx-auto hidden items-center gap-2 rounded-md border border-border bg-card px-3 py-1 text-[11px] font-semibold text-muted-foreground sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            dreamflow.app / dashboard
          </span>
          <span className="ms-auto inline-flex items-center gap-2 sm:ms-0">
            <Search size={14} className="text-muted-foreground" />
            <Bell size={14} className="text-muted-foreground" />
            <span className="h-6 w-6 rounded-full bg-[var(--mkt-accent)]/40" />
          </span>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <aside className="hidden w-44 shrink-0 flex-col gap-1 border-e border-border bg-muted/20 p-3 sm:flex lg:w-52">
            <div className="mb-3 flex items-center gap-2 px-2 py-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--mkt-accent)] text-[10px] font-black text-[var(--mkt-ink)]">
                D
              </span>
              <span className="text-sm font-black tracking-tight">DreamFlow</span>
            </div>
            {SIDEBAR.map((item) => (
              <span
                key={item.label}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold ${
                  item.active
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted-foreground'
                }`}
              >
                <item.icon size={14} />
                {item.label}
              </span>
            ))}
          </aside>

          {/* Main */}
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Institute overview
                </p>
                <p className="mt-1 text-lg font-black tracking-tight">Good to see you</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {stats.institutes} institute{stats.institutes === 1 ? '' : 's'} live
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {kpis.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-background/60 p-3"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xl font-black tabular-nums sm:text-2xl">
                    {item.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-[1.25fr_0.75fr]">
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold">Institutes</p>
                  <span className="text-[10px] font-semibold text-muted-foreground">View all</span>
                </div>
                <ul className="space-y-1">
                  {rows.length ? (
                    rows.map((item) => (
                      <li key={item.id} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
                        <BusinessAvatar business={item} size={26} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold">{item.name}</span>
                          <span className="block truncate text-[10px] text-muted-foreground">
                            /{item.slug}
                          </span>
                        </span>
                        <span className="hidden rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted-foreground sm:inline">
                          {item.plan || 'standard'}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="px-1.5 py-2 text-xs text-muted-foreground">
                      No institutes yet
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-border bg-background/60 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold">Plans</p>
                  <ChevronDown size={13} className="text-muted-foreground" />
                </div>
                <ul className="space-y-2">
                  {plans.slice(0, 3).map((plan) => (
                    <li key={plan.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold text-muted-foreground">
                        {plan.name}
                      </span>
                      <span className="shrink-0 text-[11px] font-black tabular-nums">
                        {plan.price === 0
                          ? 'Free'
                          : `${plan.price.toLocaleString()} ${plan.currency}`}
                        {plan.price !== 0 ? (
                          <span className="font-semibold text-muted-foreground">
                            {' '}
                            / {intervalLabel(plan)}
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                  {!plans.length ? (
                    <li className="text-[11px] text-muted-foreground">No active plans</li>
                  ) : null}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
