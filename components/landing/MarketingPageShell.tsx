'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import MarketingFooter from '@/components/landing/MarketingFooter';
import MarketingNav from '@/components/landing/MarketingNav';
import { marketingCssVars } from '@/components/landing/marketing-theme';
import { marketingFontClass } from '@/components/landing/MarketingFonts';
import { useLanguage } from '@/context/LanguageContext';

type MarketingPageShellProps = {
  title: string;
  description: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  wide?: boolean;
  brand?: string;
  children: React.ReactNode;
};

/** Shared chrome for public marketing pages — light studio layout. */
export default function MarketingPageShell({
  title,
  description,
  eyebrow = 'DreamFlow',
  actions,
  wide = false,
  brand = 'DreamFlow',
  children,
}: MarketingPageShellProps) {
  const { isRTL } = useLanguage();
  const reduceMotion = useReducedMotion();
  // Only skip motion when preference is known true — null on SSR must match client first paint.
  const enter =
    reduceMotion === true
      ? undefined
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`${marketingFontClass} min-h-screen bg-[var(--mkt-paper)] text-[var(--mkt-ink)] antialiased`}
      style={{
        ...marketingCssVars,
        fontFamily: 'var(--font-marketing-body), sans-serif',
      }}
    >
      <MarketingNav />

      <header className="relative overflow-hidden border-b border-[var(--mkt-line)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(80% 60% at 0% 0%, rgba(14,124,107,0.14), transparent 55%), radial-gradient(70% 50% at 100% 10%, rgba(14,124,107,0.08), transparent 50%), linear-gradient(180deg, #eef5f3 0%, var(--mkt-paper) 100%)',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(21,32,40,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(21,32,40,0.05) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'linear-gradient(to bottom, black, transparent 85%)',
          }}
        />

        <motion.div
          {...enter}
          className={`relative mx-auto px-5 pb-12 pt-24 sm:px-6 sm:pb-14 sm:pt-28 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}
        >
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--mkt-ink-faint)]"
          >
            <Link href="/" className="transition-colors hover:text-[var(--mkt-ink)]">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-[var(--mkt-ink-muted)]">{eyebrow}</span>
          </nav>

          <p
            className="text-2xl font-semibold leading-[1.2] tracking-tight text-[var(--mkt-ink)] sm:text-3xl"
            style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
          >
            {brand}
          </p>
          <h1
            className="mt-3 max-w-2xl text-xl font-semibold leading-[1.3] tracking-tight text-[var(--mkt-ink)] sm:text-2xl"
            style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
          >
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)] sm:text-[15px]">
            {description}
          </p>

          {actions ? <div className="mt-7 flex flex-wrap gap-2.5">{actions}</div> : null}
        </motion.div>
      </header>

      <main
        className={`mx-auto overflow-x-clip px-5 py-12 sm:px-6 sm:py-14 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}
      >
        <div className="space-y-14 sm:space-y-16">{children}</div>
      </main>

      <MarketingFooter />
    </div>
  );
}
