'use client';

import React from 'react';

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'start' | 'center';
  action?: React.ReactNode;
};

export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'start',
  action,
}: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <div
      className={
        centered
          ? 'mx-auto max-w-2xl text-center'
          : 'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'
      }
    >
      <div className={centered ? '' : 'max-w-2xl'}>
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mkt-accent)]">
            {eyebrow}
          </p>
        ) : null}
        <h2
          className="mt-1.5 text-lg font-semibold leading-[1.3] tracking-tight text-[var(--mkt-ink)] sm:text-xl"
          style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action && !centered ? <div className="shrink-0">{action}</div> : null}
      {action && centered ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
