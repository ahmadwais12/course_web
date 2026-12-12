import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { PublicPlan } from '@/lib/public-plans';

function planIntervalLabel(plan: PublicPlan) {
  if (plan.billing_interval === 'lifetime') return 'one-time';
  if (plan.billing_interval === 'yearly') return 'year';
  if (plan.billing_interval === 'monthly') return 'month';
  if (plan.duration_months) return `${plan.duration_months} months`;
  return plan.billing_interval;
}

function storageLabel(mb: number) {
  const gb = mb / 1024;
  return gb >= 1 ? `${Number(gb.toFixed(gb % 1 ? 1 : 0))} GB` : `${mb} MB`;
}

export default function PlanCard({
  plan,
  featured = false,
}: {
  plan: PublicPlan;
  featured?: boolean;
}) {
  const limits = [
    {
      label: 'Users',
      value: plan.max_users == null ? 'Unlimited' : plan.max_users.toLocaleString(),
    },
    {
      label: 'Storage',
      value: plan.max_storage_mb == null ? 'Unlimited' : storageLabel(plan.max_storage_mb),
    },
    {
      label: 'Branches',
      value: plan.max_branches == null ? 'Unlimited' : plan.max_branches.toLocaleString(),
    },
  ];

  return (
    <div
      className={`relative flex h-full flex-col border bg-white p-5 transition sm:p-6 ${
        featured
          ? 'border-[var(--mkt-accent)] shadow-[0_1px_0_rgba(14,124,107,0.2)]'
          : 'border-[var(--mkt-line)] hover:border-[var(--mkt-line-strong)]'
      }`}
    >
      {featured ? (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-0.5 bg-[var(--mkt-accent)]"
        />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div>
          <h3
            className="text-base font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
          >
            {plan.name}
          </h3>
          {plan.description ? (
            <p className="mt-1 text-sm leading-[1.5] text-[var(--mkt-ink-muted)]">{plan.description}</p>
          ) : null}
        </div>
        {plan.trial_days > 0 ? (
          <span className="shrink-0 border border-[var(--mkt-accent)]/30 bg-[var(--mkt-accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--mkt-accent-deep)]">
            {plan.trial_days}-day trial
          </span>
        ) : null}
      </div>

      <div className="mt-5 flex items-end gap-2">
        <span className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
          {plan.price === 0 ? 'Free' : plan.price.toLocaleString()}
        </span>
        {plan.price !== 0 ? (
          <span className="pb-0.5 text-sm font-medium text-[var(--mkt-ink-muted)]">
            {plan.currency} / {planIntervalLabel(plan)}
          </span>
        ) : (
          <span className="pb-0.5 text-sm font-medium text-[var(--mkt-ink-muted)]">forever</span>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[var(--mkt-line)] py-3.5">
        {limits.map((limit) => (
          <div key={limit.label}>
            <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--mkt-ink-faint)]">
              {limit.label}
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums">{limit.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-4 flex-1 space-y-2">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm font-medium">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[var(--mkt-accent)]" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <Link
        href="/login"
        className={`mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition ${
          featured
            ? 'bg-[var(--mkt-ink)] text-white hover:bg-[var(--mkt-accent-deep)]'
            : 'border border-[var(--mkt-line-strong)] bg-[var(--mkt-paper)] hover:border-[var(--mkt-accent)]'
        }`}
      >
        Choose {plan.name}
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}
