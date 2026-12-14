'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import LanguageSelector from '@/components/LanguageSelector';
import ThemeToggle from '@/components/ThemeToggle';
import { APP_NAME } from '@/lib/branding';
import { useLanguage } from '@/context/LanguageContext';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/businesses', label: 'Businesses' },
  { href: '/features', label: 'Features' },
  { href: '/modules', label: 'Modules' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/docs', label: 'Docs' },
  { href: '/download', label: 'Download' },
  { href: '/about', label: 'About' },
] as const;

export default function MarketingNav() {
  const pathname = usePathname() || '/';
  const { lang, setLang, isRTL } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const darkHero = pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [lang, pathname]);

  const linkActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href);

  return (
    <nav
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--mkt-line)] bg-[var(--mkt-paper)]/90 text-[var(--mkt-ink)] backdrop-blur-xl'
          : `border-b border-transparent bg-transparent ${darkHero ? 'text-white' : 'text-[var(--mkt-ink)]'}`
      }`}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:h-16 sm:px-6">
        <Link href="/" className="flex min-w-0 shrink-0 items-center" aria-label={`${APP_NAME} home`}>
          <BrandLogo size={28} showName={false} themeOverride={darkHero ? 'dark' : undefined} />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => {
            const active = linkActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]'
                    : darkHero
                      ? 'text-white/75 hover:text-white'
                      : 'text-[var(--mkt-ink-muted)] hover:text-[var(--mkt-ink)]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageSelector
            currentLang={lang}
            onLanguageChange={setLang}
            {...(darkHero ? { variant: 'outline' as const, className: 'border-white/20 text-white hover:border-white/40' } : {})}
          />
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden h-9 items-center gap-1.5 rounded-md bg-[var(--mkt-ink)] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)] sm:inline-flex"
          >
            Sign in
            <ArrowRight size={13} />
          </Link>
          <button
            type="button"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md lg:hidden ${darkHero ? 'hover:bg-white/10' : 'hover:bg-black/[0.04]'}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[var(--mkt-line)] bg-[var(--mkt-paper)] lg:hidden"
          >
            <div className="flex flex-col gap-0.5 px-4 py-3">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--mkt-ink-muted)] hover:bg-[var(--mkt-accent-soft)] hover:text-[var(--mkt-ink)]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/login"
                className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--mkt-ink)] text-sm font-semibold text-white"
              >
                Sign in
                <ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </nav>
  );
}
