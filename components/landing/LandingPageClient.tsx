'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import MarketingFooter from '@/components/landing/MarketingFooter';
import MarketingNav from '@/components/landing/MarketingNav';
import SectionHeader from '@/components/landing/SectionHeader';
import ProductPreview from '@/components/landing/ProductPreview';
import ModuleExplorer from '@/components/landing/ModuleExplorer';
import Faq from '@/components/landing/Faq';
import PlanCard from '@/components/landing/PlanCard';
import BusinessCard from '@/components/landing/BusinessCard';
import { marketingCssVars } from '@/components/landing/marketing-theme';
import { marketingFontClass } from '@/components/landing/MarketingFonts';
import { createClient } from '@/lib/supabase/client';
import { APP_NAME } from '@/lib/branding';
import type { PublicBusinessOption, LandingBusinessOption } from '@/lib/public-business';
import type { PublicDurationOption } from '@/lib/public-durations';
import type { PublicPlan } from '@/lib/public-plans';
import type { LandingContent, PlatformStats } from '@/lib/landing-content';
import { useLanguage } from '@/context/LanguageContext';

type LandingPageClientProps = {
  businesses: PublicBusinessOption[];
  allBusinesses: LandingBusinessOption[];
  durations?: PublicDurationOption[];
  content: LandingContent;
  stats: PlatformStats;
  plans: PublicPlan[];
};

function TitleWithAccent({ title, accent }: { title: string; accent: string }) {
  if (!accent) return <>{title}</>;
  const index = title.toLowerCase().indexOf(accent.toLowerCase());
  if (index < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-[var(--mkt-accent)]">{title.slice(index, index + accent.length)}</span>
      {title.slice(index + accent.length)}
    </>
  );
}

function PageLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-1.5 border-b border-[var(--mkt-accent)] pb-0.5 text-xs font-semibold text-[var(--mkt-accent-deep)] transition hover:opacity-80"
    >
      {label}
      <ArrowRight size={12} />
    </Link>
  );
}

/** Public landing — content from Dashboard → System → Website Content. */
export default function LandingPageClient({
  businesses,
  allBusinesses,
  content,
  stats,
  plans,
}: LandingPageClientProps) {
  const router = useRouter();
  const { isRTL } = useLanguage();
  const reduceMotion = useReducedMotion();
  const supabase = useMemo(() => createClient(), []);
  // Avoid motion initial props differing between SSR and client (useReducedMotion).
  const motionSafe = reduceMotion === true;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled && user) router.replace('/dashboard');
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, router]);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const highlightedPlanIndex = plans.length > 1 ? 1 : 0;
  const showPrimaryToDirectory = allBusinesses.length > 0;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`${marketingFontClass} min-h-screen bg-[var(--mkt-paper)] text-[var(--mkt-ink)] antialiased selection:bg-[var(--mkt-accent-soft)]`}
      style={{
        ...marketingCssVars,
        fontFamily: 'var(--font-marketing-body), sans-serif',
      }}
    >
      <MarketingNav />
      <main>
        {/* Hero — brand, headline, support, CTAs, full-bleed atmosphere */}
        <section className="relative overflow-hidden border-b border-[var(--mkt-line)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: content.heroImageUrl
                ? undefined
                : 'radial-gradient(90% 70% at 8% 0%, rgba(14,124,107,0.16), transparent 50%), radial-gradient(70% 55% at 95% 20%, rgba(14,124,107,0.1), transparent 45%), linear-gradient(165deg, #eaf3f1 0%, #f4f6f8 48%, #eef2f5 100%)',
            }}
          />
          {content.heroImageUrl ? (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage: `url(${content.heroImageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f4f6f8] via-[#f4f6f8]/92 to-[#f4f6f8]/55"
              />
            </>
          ) : null}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'linear-gradient(rgba(21,32,40,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(21,32,40,0.045) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'linear-gradient(to bottom, black 30%, transparent 92%)',
            }}
          />

          <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
            <motion.div
              initial={motionSafe ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl"
            >
              <p
                className="text-3xl font-semibold leading-[1.15] tracking-tight text-[var(--mkt-ink)] sm:text-4xl md:text-[2.75rem]"
                style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
              >
                DreamFlow
              </p>
              <h1
                className="mt-4 text-xl font-semibold leading-[1.3] tracking-tight text-[var(--mkt-ink)] sm:text-2xl"
                style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
              >
                <TitleWithAccent title={content.title} accent={content.titleAccent} />
              </h1>
              <p className="mt-3 max-w-xl text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)] sm:text-[15px]">
                {content.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {showPrimaryToDirectory ? (
                  <button
                    type="button"
                    onClick={() => goTo('businesses')}
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
                  >
                    {content.primaryCta}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
                  >
                    {content.primaryCta}
                    <ArrowRight size={15} />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => goTo('modules')}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--mkt-line-strong)] bg-white/70 px-4 text-sm font-semibold text-[var(--mkt-ink)] transition hover:border-[var(--mkt-accent)]"
                >
                  {content.secondaryCta}
                  <ArrowUpRight size={14} />
                </button>
              </div>

              <p className="mt-5 text-sm text-[var(--mkt-ink-faint)]">
                Already on the platform?{' '}
                <Link
                  href="/login"
                  className="font-semibold text-[var(--mkt-accent-deep)] underline-offset-4 hover:underline"
                >
                  Sign in to {APP_NAME}
                </Link>
              </p>
            </motion.div>
          </div>
        </section>

        {content.announcement ? (
          <section className="border-b border-[var(--mkt-line)] bg-[var(--mkt-accent-soft)]">
            <div className="mx-auto max-w-6xl px-5 py-2.5 text-center text-xs font-semibold text-[var(--mkt-accent-deep)] sm:px-6">
              {content.announcement}
            </div>
          </section>
        ) : null}

        {content.highlights.length ? (
          <section className="border-b border-[var(--mkt-line)] bg-white/50">
            <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-1.5 px-5 py-3.5 text-sm text-[var(--mkt-ink-muted)] sm:px-6">
              {content.highlights.map((item, index) => (
                <span key={item}>
                  {index > 0 ? <span className="me-6 text-[var(--mkt-line-strong)]">|</span> : null}
                  {item}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <section id="features" className="scroll-mt-24">
          <motion.div
            initial={motionSafe ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20"
          >
            <SectionHeader
              eyebrow="Capabilities"
              title="What teams get from day one."
              description="Editable from the CMS — written for how institutes actually operate."
              action={<PageLink href="/features" label="Explore features" />}
            />
            <div className="mt-8 divide-y divide-[var(--mkt-line)] border-y border-[var(--mkt-line)]">
              {content.features.map((feature, index) => (
                <article
                  key={`${feature.title}-${index}`}
                  className="grid gap-3 py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:py-6"
                >
                  <p
                    className="text-sm font-semibold tabular-nums text-[var(--mkt-accent)]"
                    style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-tight text-[var(--mkt-ink)] sm:text-base">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-[1.55] text-[var(--mkt-ink-muted)]">
                      {feature.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </motion.div>
        </section>

        <section id="modules" className="scroll-mt-24 bg-[var(--mkt-wash)]">
          <motion.div
            initial={motionSafe ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20"
          >
            <SectionHeader
              eyebrow="Modules"
              title="One platform, every operation."
              description="Each module stays connected to shared institute records."
              action={<PageLink href="/modules" label="See all modules" />}
            />
            <div className="mt-8">
              <ModuleExplorer
                modules={content.modules}
                ctaHref="/login"
                ctaLabel="Sign in to explore"
              />
            </div>
          </motion.div>
        </section>

        <section id="businesses" className="scroll-mt-24">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
            <SectionHeader
              eyebrow="Directory"
              title={content.directoryHeading || 'Institutes running on DreamFlow.'}
              description="Published businesses with profiles, programs, and staff-facing details."
              action={<PageLink href="/businesses" label="View all businesses" />}
            />
            <div className="mt-8">
              {allBusinesses.length ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {allBusinesses.slice(0, 6).map((item) => (
                    <BusinessCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-[var(--mkt-line-strong)] bg-white/60 px-6 py-10 text-center text-sm text-[var(--mkt-ink-muted)]">
                  No businesses yet. Create an institute in the dashboard and it will appear here.
                </div>
              )}
            </div>
          </div>
        </section>

        {plans.length > 0 ? (
          <section id="pricing" className="scroll-mt-24 bg-white/60">
            <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
              <SectionHeader
                eyebrow="Pricing"
                title="Plans aligned to institute growth."
                description="Limits come from the live plan catalog in your dashboard."
                action={<PageLink href="/pricing" label="Compare all plans" />}
              />
              <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {plans.map((plan, index) => (
                  <div key={plan.id} className="h-full">
                    <PlanCard plan={plan} featured={index === highlightedPlanIndex} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <Faq items={content.faqs} description="Answers managed from the CMS dashboard." />
        </section>

        <section className="border-y border-[var(--mkt-line)] bg-[var(--mkt-wash)] px-5 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="Platform view"
              title="Preview the live workspace."
              description="Real platform counts and active businesses."
              action={<PageLink href="/features" label="Open full features page" />}
            />
            <div className="mt-8">
              <ProductPreview stats={stats} businesses={businesses} plans={plans} />
            </div>
          </div>
        </section>

        <section id="auth-section" className="px-5 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 border-y border-[var(--mkt-line)] py-10 sm:flex-row sm:items-center">
            <div className="max-w-lg">
              <h2
                className="text-lg font-semibold leading-[1.3] tracking-tight sm:text-xl"
                style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}
              >
                Start with {APP_NAME}
              </h2>
              <p className="mt-2 text-sm leading-[1.55] text-[var(--mkt-ink-muted)]">
                Sign in with your institute account, or browse published businesses first.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/businesses"
                className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--mkt-line-strong)] bg-white px-4 text-sm font-semibold transition hover:border-[var(--mkt-accent)]"
              >
                Browse businesses
              </Link>
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
              >
                Go to login
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
