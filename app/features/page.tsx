import Link from 'next/link';
import { ArrowRight, BarChart3, Briefcase, CheckCircle2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import SectionHeader from '@/components/landing/SectionHeader';
import ProductPreview from '@/components/landing/ProductPreview';
import { getLandingContent, getPlatformStats } from '@/lib/landing-content';
import { listPublicBusinesses } from '@/lib/public-business';
import { listPublicPlans } from '@/lib/public-plans';

export const dynamic = 'force-dynamic';

const ICONS = [CheckCircle2, BarChart3, GraduationCap, Briefcase, Users, ShieldCheck];

const FLOW = [
  {
    title: 'Capture once',
    body: 'Admissions, students, guardians, and attendance are recorded in one place instead of per module.',
  },
  {
    title: 'Work from the same records',
    body: 'Finance, HR, and academics read the same enrolled students and active staff — nobody re-enters data.',
  },
  {
    title: 'Report with confidence',
    body: 'Dashboards and exports pull from the live records, so the numbers on screen match the database.',
  },
];

export default async function FeaturesPage() {
  const [content, stats, businesses, plans] = await Promise.all([
    getLandingContent(),
    getPlatformStats(),
    listPublicBusinesses(),
    listPublicPlans(),
  ]);

  const page = content.pages.features;

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
      wide
      actions={
        <>
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
          >
            See plans
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/download"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--mkt-line-strong)] bg-white px-4 text-sm font-semibold transition hover:border-[var(--mkt-accent)]"
          >
            Get the clients
          </Link>
        </>
      }
    >
      <section>
        <SectionHeader
          eyebrow="Inside the workspace"
          title="One console for the whole institute."
          description="KPIs, institutes, plans, and modules sit in the same window — exactly what your team sees after signing in."
        />
        <div className="mt-10">
          <ProductPreview stats={stats} businesses={businesses} plans={plans} />
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Capability ledger"
          title="Six capabilities, zero silos."
          description="Each capability below runs on shared records and is enforced by server-side authorization."
        />
        <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
          {content.features.map((feature, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <article
                key={`${feature.title}-${index}`}
                className="group grid gap-4 border-b border-border p-6 transition-colors last:border-b-0 hover:bg-muted/40 sm:grid-cols-[64px_1fr_auto] sm:items-start sm:p-7"
              >
                <div className="flex items-center gap-4 sm:flex-col sm:items-start">
                  <span className="text-lg font-bold tabular-nums text-border transition-colors group-hover:text-[var(--mkt-accent)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--mkt-accent)]/25 bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]">
                    <Icon size={20} />
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">{feature.title}</h3>
                  <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
                <span className="hidden rounded-full border border-border bg-background px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:inline">
                  Included
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Shared records"
          title="How the data moves."
          description="No module owns a copy of the truth — they all read from the same institute records."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FLOW.map((step, index) => (
            <div
              key={step.title}
              className="relative overflow-hidden rounded-3xl border border-border bg-card p-7"
            >
              <span className="text-2xl font-bold leading-none tabular-nums text-border">
                0{index + 1}
              </span>
              <h3 className="mt-4 text-base font-bold tracking-tight sm:text-lg">{step.title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {step.body}
              </p>
              {index < FLOW.length - 1 ? (
                <ArrowRight
                  size={18}
                  className="absolute end-5 top-7 hidden text-muted-foreground/40 md:block"
                />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-6 border-y border-[var(--mkt-line)] py-10 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            See it running on your own records.
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
            Create an institute, add a branch, and enroll your first student — the rest of the
            platform follows.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/businesses"
            className="inline-flex h-10 items-center rounded-md border border-[var(--mkt-line-strong)] bg-white px-4 text-sm font-semibold transition hover:border-[var(--mkt-accent)]"
          >
            Browse businesses
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
          >
            Sign in
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </MarketingPageShell>
  );
}
