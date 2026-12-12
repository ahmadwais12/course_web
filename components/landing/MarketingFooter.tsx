'use client';

import React from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { APP_NAME } from '@/lib/branding';
import { useLanguage } from '@/context/LanguageContext';

const COLS = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/modules', label: 'Modules' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/download', label: 'Download' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { href: '/businesses', label: 'Businesses' },
      { href: '/docs', label: 'Docs' },
      { href: '/about', label: 'About' },
      { href: '/login', label: 'Sign in' },
    ],
  },
];

export default function MarketingFooter() {
  const { isRTL } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer
      dir={isRTL ? 'rtl' : 'ltr'}
      className="border-t border-[var(--mkt-line)] bg-[var(--mkt-wash)] text-[var(--mkt-ink)]"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-6">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <BrandLogo size={32} showName={false} />
            <span
              className="text-base font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
            >
              {APP_NAME}
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-[1.55] text-[var(--mkt-ink-muted)]">
            One workspace for admissions, attendance, academics, finance, and reporting.
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.title}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mkt-accent)]">
              {col.title}
            </p>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-[var(--mkt-ink-muted)] transition hover:text-[var(--mkt-ink)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--mkt-line)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs text-[var(--mkt-ink-faint)] sm:px-6">
          <span>
            © {year} {APP_NAME}
          </span>
          <span>Web · Mobile · Desktop</span>
        </div>
      </div>
    </footer>
  );
}
