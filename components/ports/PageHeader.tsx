'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import PageMoreMenu from './PageMoreMenu';
import { usePageChrome, useRegisterHeaderMenu } from './PageChrome';

type PageHeaderProps = {
  title: string;
  description?: string;
  pill?: string;
  pillTone?: 'live' | 'offline' | 'neutral';
  actions?: React.ReactNode;
  /** Rendered on the start side of the title, e.g. a back button. */
  leading?: React.ReactNode;
  className?: string;
  /** Show the three-dot menu at the end of the header. Hidden when a Filters toolbar already shows it. */
  moreMenu?: boolean;
};

const pillTones = {
  live: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  offline: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  neutral: 'border-border bg-muted text-muted-foreground',
};

/** Standard page title row with optional live pill + actions */
export default function PageHeader({
  title,
  description,
  pill,
  pillTone = 'live',
  actions,
  leading,
  className,
  moreMenu = true,
}: PageHeaderProps) {
  const chrome = usePageChrome();
  useRegisterHeaderMenu();
  const showMoreMenu = moreMenu && (!chrome || (chrome.ready && chrome.filterMenus === 0));

  return (
    <header
      className={cn(
        'flex flex-wrap items-start justify-between gap-4 animate-fade-up',
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {leading ? <div className="shrink-0 pt-0.5">{leading}</div> : null}
        <div className="min-w-0">
          <h1 className="m-0 mb-1 text-[27px] font-bold leading-tight tracking-tight text-slate-950 dark:text-slate-50 sm:text-[30px]">
            {title}
          </h1>
          {description && (
            <p className="m-0 mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {description}
            </p>
          )}
        </div>
      </div>

      {(pill || actions || showMoreMenu) && (
        <div className="flex flex-wrap items-center gap-2">
          {pill && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide',
                pillTones[pillTone]
              )}
            >
              {pill}
            </span>
          )}
          {actions}
          {showMoreMenu ? <PageMoreMenu /> : null}
        </div>
      )}
    </header>
  );
}
