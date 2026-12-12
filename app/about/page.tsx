import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Globe2,
  GraduationCap,
  Languages,
  MonitorSmartphone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import SectionHeader from '@/components/landing/SectionHeader';
import { getLandingContent, getPlatformStats } from '@/lib/landing-content';

export const dynamic = 'force-dynamic';

const VALUE_ICONS = [ShieldCheck, Languages, MonitorSmartphone, BarChart3];

const AUDIENCES = [
  {
    title: 'Institutes & training centers',
    body: 'Manage enrollment, attendance, classes, and program lengths from one workspace.',
    icon: GraduationCap,
  },
  {
    title: 'Administrators',
    body: 'Track payments, payroll, compliance, and every role from a single dashboard.',
    icon: Users,
  },
  {
    title: 'Teachers & staff',
    body: 'Open a focused daily workspace for classes, attendance, and leave.',
    icon: Globe2,
  },
];

export default async function AboutPage() {
  const [content, stats] = await Promise.all([getLandingContent(), getPlatformStats()]);

  const statItems = [
    { label: 'Institutes', value: stats.institutes },
    { label: 'Students', value: stats.students },
    { label: 'Programs', value: stats.programs },
    { label: 'Classes', value: stats.classes },
  ].filter((item) => item.value > 0);

  const page = content.pages.about;

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
      wide
    >
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--mkt-accent-deep)]">
            Our mission
          </p>
          <p className="mt-3 text-base font-semibold leading-[1.4] tracking-tight sm:text-lg">
            {content.aboutMission}
          </p>
          <p className="mt-3 max-w-xl text-sm font-medium leading-[1.55] text-muted-foreground">
            {content.aboutBody}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-8 shadow-sm">
          <div
            aria-hidden
            className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full bg-[var(--mkt-accent-soft)] blur-3xl"
          />
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Platform highlights
          </p>
          <ul className="mt-5 space-y-3">
            {content.highlights.map((item, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <li key={item} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]">
                    <Icon size={15} />
                  </span>
                  <span className="text-sm font-bold">{item}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {statItems.length ? (
        <section>
          <SectionHeader
            eyebrow="On the platform today"
            title="Real numbers, straight from the database."
            description="These counts come from live records — no marketing estimates."
          />
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-4">
            {statItems.map((item) => (
              <div key={item.label} className="bg-card px-6 py-8 text-center">
                <dd className="text-2xl font-bold tabular-nums sm:text-3xl">
                  {item.value.toLocaleString()}
                </dd>
                <dt className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {item.label}
                </dt>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section>
        <SectionHeader
          eyebrow="Who it is for"
          title="Built for the people running the campus."
          description="Every role gets a workspace shaped around what they actually do."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {AUDIENCES.map((audience) => (
            <article
              key={audience.title}
              className="rounded-3xl border border-border bg-card p-6 shadow-sm transition hover:border-[var(--mkt-accent)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--mkt-accent)]/25 bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]">
                <audience.icon size={20} />
              </span>
              <h3 className="mt-5 text-lg font-black tracking-tight">{audience.title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {audience.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-6 border-y border-[var(--mkt-line)] py-10 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">Talk to the platform.</h2>
          <p className="mt-2 text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
            Sign in from the homepage or open your business page. For product questions, use the
            support tools inside your signed-in workspace.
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
            Go to login
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </MarketingPageShell>
  );
}
