'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import BusinessCard from '@/components/landing/BusinessCard';
import type { LandingBusinessOption } from '@/lib/public-business';

type StatusFilter = 'all' | 'live' | 'draft';

export default function BusinessDirectory({
  businesses,
  previewAccess = false,
}: {
  businesses: LandingBusinessOption[];
  previewAccess?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [plan, setPlan] = useState('all');

  const plans = useMemo(
    () => Array.from(new Set(businesses.map((item) => item.plan || 'standard'))).sort(),
    [businesses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses.filter((item) => {
      if (status === 'live' && !item.published) return false;
      if (status === 'draft' && item.published) return false;
      if (plan !== 'all' && (item.plan || 'standard') !== plan) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.tagline || '').toLowerCase().includes(q)
      );
    });
  }, [businesses, plan, query, status]);

  const live = businesses.filter((item) => item.published).length;
  const draft = businesses.length - live;

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, slug, or tagline"
            aria-label="Search businesses"
            className="h-11 w-full rounded-xl border border-border bg-background ps-10 pe-10 text-sm font-medium outline-none transition focus:border-[var(--mkt-accent)] focus:ring-2 focus:ring-[var(--mkt-accent)]/30"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X size={14} />
            </button>
          ) : null}
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { value: 'all', label: `All ${businesses.length}` },
              { value: 'live', label: `Live ${live}` },
              { value: 'draft', label: `Draft ${draft}` },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatus(option.value)}
              aria-pressed={status === option.value}
              className={`h-9 rounded-full px-3.5 text-xs font-bold transition ${
                status === option.value
                  ? 'bg-[var(--mkt-ink)] text-white shadow-sm dark:bg-[var(--mkt-accent)] dark:text-[var(--mkt-ink)]'
                  : 'border border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {plans.length > 1 ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="me-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Plan
          </span>
          <button
            type="button"
            onClick={() => setPlan('all')}
            aria-pressed={plan === 'all'}
            className={`h-8 rounded-full px-3 text-[11px] font-bold uppercase tracking-wide transition ${
              plan === 'all'
                ? 'bg-[var(--mkt-accent)] text-[var(--mkt-ink)]'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            All plans
          </button>
          {plans.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setPlan(option)}
              aria-pressed={plan === option}
              className={`h-8 rounded-full px-3 text-[11px] font-bold uppercase tracking-wide transition ${
                plan === option
                  ? 'bg-[var(--mkt-accent)] text-[var(--mkt-ink)]'
                  : 'border border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}

      <p className="mt-4 text-xs font-semibold text-muted-foreground">
        Showing {filtered.length} of {businesses.length} business
        {businesses.length === 1 ? '' : 'es'}
        {draft > 0 && previewAccess ? ' — drafts open in preview mode.' : ''}
      </p>

      {filtered.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <BusinessCard key={item.id} item={item} previewAccess={previewAccess} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <h3 className="text-base font-black tracking-tight">No matches</h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm font-medium text-muted-foreground">
            Try a different name, clear the search, or switch the plan filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatus('all');
              setPlan('all');
            }}
            className="mt-5 inline-flex h-10 items-center rounded-xl border border-border bg-background px-4 text-xs font-bold transition hover:bg-muted"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
