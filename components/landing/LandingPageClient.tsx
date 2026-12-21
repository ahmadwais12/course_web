'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Building2,
  Check,
  GraduationCap,
  Layers3,
  LockKeyhole,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import MarketingFooter from '@/components/landing/MarketingFooter';
import MarketingNav from '@/components/landing/MarketingNav';
import ProductPreview from '@/components/landing/ProductPreview';
import ModuleExplorer from '@/components/landing/ModuleExplorer';
import Faq from '@/components/landing/Faq';
import PlanCard from '@/components/landing/PlanCard';
import BusinessCard from '@/components/landing/BusinessCard';
import { marketingCssVars } from '@/components/landing/marketing-theme';
import { marketingFontClass } from '@/components/landing/MarketingFonts';
import { createClient } from '@/lib/supabase/client';
import { restoreBrowserSession } from '@/lib/auth-session';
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

const FEATURE_ICONS = [
  BookOpenCheck,
  UsersRound,
  GraduationCap,
  LockKeyhole,
  Layers3,
  Building2,
];
function TitleWithAccent({ title, accent }: { title: string; accent: string }) {
  if (!accent) return <>{title}</>;
  const index = title.toLowerCase().indexOf(accent.toLowerCase());
  if (index < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-[#57d6bd]">{title.slice(index, index + accent.length)}</span>
      {title.slice(index + accent.length)}
    </>
  );
}

function SectionIntro({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  light = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
  light?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className={`text-xs font-bold uppercase tracking-[0.18em] ${light ? 'text-[#70ddc5]' : 'text-[var(--mkt-accent)]'}`}>
          {eyebrow}
        </p>
        <h2 className={`mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.04em] sm:text-4xl ${light ? 'text-white' : 'text-[var(--mkt-ink)]'}`}>
          {title}
        </h2>
        <p className={`mt-3 max-w-xl text-sm leading-6 sm:text-base ${light ? 'text-white/65' : 'text-[var(--mkt-ink-muted)]'}`}>
          {description}
        </p>
      </div>
      {href && linkLabel ? (
        <Link href={href} className={`inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold transition hover:gap-3 ${light ? 'text-white' : 'text-[var(--mkt-accent-deep)]'}`}>
          {linkLabel}<ArrowUpRight size={16} />
        </Link>
      ) : null}
    </div>
  );
}

/** Public landing — CMS copy with live platform data. */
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
  const [heroTermIndex, setHeroTermIndex] = React.useState(0);
  const supabase = useMemo(() => createClient(), []);
  const motionSafe = reduceMotion === true;
  const highlightedPlanIndex = plans.length > 1 ? 1 : 0;
  const showPrimaryToDirectory = allBusinesses.length > 0;
  const baseHeroTerm = content.heroTerms[0]?.trim() ?? '';
  const heroTermPattern = useMemo(() => {
    const escaped = baseHeroTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return escaped ? new RegExp(`\\b${escaped}\\b`, 'i') : null;
  }, [baseHeroTerm]);

  useEffect(() => {
    if (
      reduceMotion === true ||
      content.heroTerms.length < 2 ||
      !heroTermPattern?.test(content.title)
    ) return;
    const timer = window.setInterval(() => {
      setHeroTermIndex((index) => (index + 1) % content.heroTerms.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [content.heroTerms, content.title, heroTermPattern, reduceMotion]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const session = await restoreBrowserSession(supabase);
      if (!cancelled && session?.user) router.replace('/portal');
    })();
    return () => { cancelled = true; };
  }, [supabase, router]);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderHeroTitle = () => {
    const match = heroTermPattern?.exec(content.title);
    const activeTermIndex = content.heroTerms.length
      ? heroTermIndex % content.heroTerms.length
      : 0;
    if (!match || activeTermIndex === 0) {
      return <TitleWithAccent title={content.title} accent={content.titleAccent} />;
    }
    const before = content.title.slice(0, match.index);
    const after = content.title.slice(match.index + match[0].length);
    return (
      <>
        <TitleWithAccent title={before} accent={content.titleAccent} />
        <span className="inline-grid overflow-hidden align-bottom">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeTermIndex}
              initial={motionSafe ? false : { opacity: 0, y: '70%' }}
              animate={{ opacity: 1, y: '0%' }}
              exit={motionSafe ? undefined : { opacity: 0, y: '-70%' }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="col-start-1 row-start-1 whitespace-nowrap"
            >
              {content.heroTerms[activeTermIndex] ?? baseHeroTerm}
            </motion.span>
          </AnimatePresence>
        </span>
        <TitleWithAccent title={after} accent={content.titleAccent} />
      </>
    );
  };

  const statsItems = [
    { label: 'Institutes', value: stats.institutes, icon: Building2 },
    { label: 'Students', value: stats.students, icon: UsersRound },
    { label: 'Programs', value: stats.programs, icon: GraduationCap },
    { label: 'Classes', value: stats.classes, icon: BookOpenCheck },
  ];

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`${marketingFontClass} min-h-screen bg-[var(--mkt-paper)] text-[var(--mkt-ink)] antialiased selection:bg-[var(--mkt-accent-soft)]`}
      style={{ ...marketingCssVars, fontFamily: 'var(--font-marketing-body), sans-serif' }}
    >
      <MarketingNav />
      <main>
        <section className="relative isolate overflow-hidden bg-[#071820] text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_17%_10%,rgba(24,145,128,.28),transparent_40%),radial-gradient(ellipse_at_85%_78%,rgba(29,90,122,.32),transparent_38%),linear-gradient(135deg,#071820_10%,#102a32_58%,#10222e)]" />
          {content.heroImageUrl ? (
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.13] mix-blend-screen" style={{ backgroundImage: `url(${content.heroImageUrl})` }} />
          ) : null}
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,.3)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.3)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
          <div aria-hidden className="pointer-events-none absolute -right-32 top-36 h-96 w-96 rounded-full border border-white/[0.06] sm:right-[34%] sm:top-16" />
          <div aria-hidden className="pointer-events-none absolute -right-20 top-48 h-72 w-72 rounded-full border border-white/[0.06] sm:right-[38%] sm:top-24" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-36 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10 lg:px-10 lg:pb-24">
            <motion.div
              initial={motionSafe ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/80 backdrop-blur">
                <Sparkles size={13} className="text-[#70ddc5]" />
                {content.eyebrow || 'Education operations, in sync'}
              </div>
              <h1 className="mt-6 text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.055em] sm:text-6xl lg:text-[4.35rem]" style={{ fontFamily: 'var(--font-marketing-display), sans-serif' }}>
                {renderHeroTitle()}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
                {content.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {showPrimaryToDirectory ? (
                  <button type="button" onClick={() => goTo('businesses')} className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#75dec8] px-5 text-sm font-bold text-[#08211e] shadow-[0_10px_30px_rgba(54,199,166,.2)] transition hover:-translate-y-0.5 hover:bg-[#91ead7]">
                    {content.primaryCta}<ArrowRight size={16} />
                  </button>
                ) : (
                  <Link href="/login" className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#75dec8] px-5 text-sm font-bold text-[#08211e] shadow-[0_10px_30px_rgba(54,199,166,.2)] transition hover:-translate-y-0.5 hover:bg-[#91ead7]">
                    {content.primaryCta}<ArrowRight size={16} />
                  </Link>
                )}
                <button type="button" onClick={() => goTo('modules')} className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.12]">
                  {content.secondaryCta}<ArrowDown size={15} />
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={motionSafe ? false : { opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative min-w-0 lg:ps-2"
            >
              <div aria-hidden className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[#42d8b7]/10 blur-3xl" />
              <div className="relative rounded-[1.6rem] border border-white/15 bg-white/[0.08] p-2 shadow-[0_35px_100px_rgba(0,0,0,.35)] backdrop-blur sm:rounded-[2rem] sm:p-3">
                <ProductPreview stats={stats} businesses={businesses} plans={plans} />
              </div>
              <div className="absolute -bottom-5 left-5 hidden items-center gap-3 rounded-2xl border border-white/15 bg-[#102831]/95 px-4 py-3 shadow-xl backdrop-blur sm:flex lg:-left-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#75dec8]/15 text-[#75dec8]"><LockKeyhole size={17} /></span>
                <span><span className="block text-xs font-semibold text-white">Private by design</span><span className="mt-0.5 block text-[10px] text-white/55">Permissions at every step</span></span>
              </div>
            </motion.div>
          </div>
          {content.announcement ? (
            <div className="relative border-t border-white/10 bg-white/[0.04] px-5 py-3 text-center text-xs font-semibold text-white/75">{content.announcement}</div>
          ) : null}
        </section>

        <section aria-label="Platform overview" className="relative z-10 -mt-px border-b border-[var(--mkt-line)] bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[var(--mkt-line)] px-5 sm:px-8 md:grid-cols-4 lg:px-10">
            {statsItems.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 py-5 first:ps-0 sm:gap-4 sm:py-6 sm:ps-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5f1] text-[var(--mkt-accent)]"><Icon size={18} /></span>
                <span><span className="block text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{value.toLocaleString()}</span><span className="text-[11px] font-medium text-[var(--mkt-ink-muted)] sm:text-xs">{label}</span></span>
              </div>
            ))}
          </div>
        </section>

        {content.highlights.length ? (
          <section className="border-b border-[var(--mkt-line)] bg-[#eef5f3]">
            <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-8 gap-y-2 px-5 py-4 text-xs font-semibold text-[var(--mkt-ink-muted)] sm:px-8">
              {content.highlights.map((item) => <span key={item} className="inline-flex items-center gap-2"><Check size={13} className="text-[var(--mkt-accent)]" />{item}</span>)}
            </div>
          </section>
        ) : null}

        <section id="features" className="scroll-mt-24 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
            <SectionIntro eyebrow={content.pages.features.eyebrow} title={content.pages.features.title} description={content.pages.features.description} href="/features" linkLabel={content.pages.features.eyebrow} />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {content.features.slice(0, 6).map((feature, index) => {
                const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
                return (
                  <article key={`${feature.title}-${index}`} className="group rounded-2xl border border-[var(--mkt-line)] bg-[#fbfcfc] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#a4d9cd] hover:bg-white hover:shadow-[0_18px_45px_rgba(22,53,54,.08)] sm:p-7">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5f1] text-[var(--mkt-accent)] transition group-hover:bg-[#d7f1e9]"><Icon size={20} /></span>
                    <h3 className="mt-5 text-base font-semibold tracking-tight">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--mkt-ink-muted)]">{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="modules" className="scroll-mt-24 bg-[#edf4f2]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
            <SectionIntro eyebrow={content.pages.modules.eyebrow} title={content.pages.modules.title} description={content.pages.modules.description} href="/modules" linkLabel={content.pages.modules.eyebrow} />
            <div className="mt-10 rounded-[1.75rem] border border-white bg-white p-4 shadow-[0_20px_65px_rgba(22,53,54,.07)] sm:p-8">
              <ModuleExplorer modules={content.modules} ctaHref="/login" ctaLabel={content.secondaryCta} />
            </div>
          </div>
        </section>

        {allBusinesses.length ? <section id="businesses" className="scroll-mt-24 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
            <SectionIntro eyebrow={content.pages.businesses.eyebrow} title={content.directoryHeading || content.pages.businesses.title} description={content.pages.businesses.description} href="/businesses" linkLabel={content.pages.businesses.eyebrow} />
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allBusinesses.slice(0, 6).map((item) => <BusinessCard key={item.id} item={item} />)}
            </div>
          </div>
        </section> : null}

        {plans.length > 0 ? (
          <section id="pricing" className="scroll-mt-24 bg-[#f4f7f6]">
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <SectionIntro eyebrow={content.pages.pricing.eyebrow} title={content.pages.pricing.title} description={content.pages.pricing.description} href="/pricing" linkLabel={content.pages.pricing.eyebrow} />
              <div className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {plans.slice(0, 3).map((plan, index) => <div key={plan.id} className="h-full"><PlanCard plan={plan} featured={index === highlightedPlanIndex} /></div>)}
              </div>
            </div>
          </section>
        ) : null}

        {content.faqs.length ? (
          <section className="bg-white">
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <Faq items={content.faqs} eyebrow={content.pages.faq.eyebrow} title={content.pages.faq.title} description={content.pages.faq.description} />
            </div>
          </section>
        ) : null}

        <section id="auth-section" className="bg-white px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#0b242d] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#38bd9f]/20 blur-3xl" />
            <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#75dec8]">{content.homeCta.eyebrow}</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{content.homeCta.title}</h2>
                <p className="mt-3 text-sm leading-6 text-white/65 sm:text-base">{content.homeCta.description}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link href="/businesses" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10">{content.homeCta.browseLabel}</Link>
                <Link href="/login" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#75dec8] px-5 text-sm font-bold text-[#08211e] transition hover:bg-[#91ead7]">{content.homeCta.loginLabel}<ArrowRight size={15} /></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
