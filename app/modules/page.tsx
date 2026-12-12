import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BarChart3, ClipboardList, Database } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import SectionHeader from '@/components/landing/SectionHeader';
import ModuleExplorer from '@/components/landing/ModuleExplorer';
import { getLandingContent } from '@/lib/landing-content';

export const dynamic = 'force-dynamic';

const PILLARS = [
  {
    title: 'Capture',
    icon: ClipboardList,
    body: 'Admissions, enrollment, guardians, attendance, and grades enter through one student record.',
  },
  {
    title: 'Process',
    icon: Database,
    body: 'Finance, HR, and leave work against those same records — no parallel spreadsheets.',
  },
  {
    title: 'Report',
    icon: BarChart3,
    body: 'Dashboards and exports read live data, scoped to the institute and the signed-in role.',
  },
];

export default async function ModulesPage() {
  const content = await getLandingContent();

  const page = content.pages.modules;

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
      actions={
        <>
          <Link
            href="/login"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
          >
            Open the platform
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--mkt-line-strong)] bg-white px-4 text-sm font-semibold transition hover:border-[var(--mkt-accent)]"
          >
            Compare plans
          </Link>
        </>
      }
    >
      <section>
        <ModuleExplorer
          modules={content.modules}
          ctaHref="/login"
          ctaLabel="Sign in to explore"
        />
      </section>

      <section>
        <SectionHeader
          eyebrow="Data flow"
          title="Capture once, use everywhere."
          description="A student enrolled in admissions is immediately available to attendance, finance, academics, and every report."
        />
        <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
          {PILLARS.map((pillar, index) => (
            <div
              key={pillar.title}
              className="grid gap-4 border-b border-border p-6 last:border-b-0 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-7"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--mkt-accent)]/25 bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]">
                <pillar.icon size={21} />
              </span>
              <div>
                <h3 className="text-lg font-black tracking-tight">{pillar.title}</h3>
                <p className="mt-1 text-sm font-medium leading-relaxed text-muted-foreground">
                  {pillar.body}
                </p>
              </div>
              <span className="text-2xl font-bold tabular-nums text-border">
                0{index + 1}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-6 border-y border-[var(--mkt-line)] py-10 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            Ready to connect your campus?
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
            Sign in to open every module, or open a live institute page to see how the records
            surface in public.
          </p>
        </div>
        <Link
          href="/businesses"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
        >
          Browse businesses
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </MarketingPageShell>
  );
}
