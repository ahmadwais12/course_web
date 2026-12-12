'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import type { LandingModule } from '@/lib/landing-content';

type ModuleExplorerProps = {
  modules: LandingModule[];
  ctaHref?: string;
  ctaLabel?: string;
};

export default function ModuleExplorer({
  modules,
  ctaHref = '/login',
  ctaLabel = 'Open the platform',
}: ModuleExplorerProps) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const current = modules[active];

  if (!modules.length) return null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
      <div className="flex min-w-0 flex-col gap-1">
        {modules.map((module, index) => {
          const selected = index === active;
          return (
            <button
              key={`${module.title}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={selected}
              className={`group flex w-full items-center gap-3 border px-3.5 py-3 text-start transition ${
                selected
                  ? 'border-[var(--mkt-accent)] bg-white'
                  : 'border-transparent hover:border-[var(--mkt-line)] hover:bg-white/70'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold tabular-nums ${
                  selected
                    ? 'bg-[var(--mkt-accent)] text-white'
                    : 'border border-[var(--mkt-line)] bg-white text-[var(--mkt-ink-faint)]'
                }`}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{module.title}</span>
                <span className="mt-0.5 block truncate text-xs text-[var(--mkt-ink-muted)]">
                  {module.description}
                </span>
              </span>
              <ArrowRight
                size={14}
                className={`shrink-0 transition ${
                  selected
                    ? 'text-[var(--mkt-accent)]'
                    : 'text-transparent group-hover:text-[var(--mkt-ink-faint)]'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="relative min-w-0 border border-[var(--mkt-line)] bg-white p-5 sm:p-7">
        <motion.div
          key={active}
          initial={reduceMotion === true ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--mkt-accent)]">
              <Layers size={12} />
              Module {String(active + 1).padStart(2, '0')}
            </span>
            <span className="text-xl font-semibold tabular-nums text-[var(--mkt-line-strong)]">
              {String(active + 1).padStart(2, '0')}
            </span>
          </div>

          <h3
            className="mt-5 text-lg font-semibold leading-[1.3] tracking-tight sm:text-xl"
            style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
          >
            {current.title}
          </h3>
          <p className="mt-2 text-sm leading-[1.55] text-[var(--mkt-ink-muted)]">
            {current.description}
          </p>

          <div className="mt-6 space-y-2 border-t border-[var(--mkt-line)] pt-5">
            {[
              'Shares records with every other module',
              'Server-side authorization on each action',
              'Available on web, mobile, and desktop',
            ].map((line) => (
              <p key={line} className="flex items-start gap-2 text-sm font-medium">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[var(--mkt-accent)]" />
                {line}
              </p>
            ))}
          </div>

          <Link
            href={ctaHref}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
          >
            {ctaLabel}
            <ArrowRight size={14} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
