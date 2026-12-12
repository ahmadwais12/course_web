import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, GraduationCap, Monitor, School, ServerCog } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import { getLandingContent } from '@/lib/landing-content';

export const dynamic = 'force-dynamic';

const ICONS = [ArrowRight, School, Clock, ServerCog, GraduationCap, Monitor, BookOpen];

function slugify(title: string, index: number) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `section-${index + 1}`;
}

export default async function DocsPage() {
  const content = await getLandingContent();
  const page = content.pages.docs;
  const sections = content.docsSections.map((section, index) => ({
    ...section,
    id: slugify(section.title, index),
    icon: ICONS[index % ICONS.length],
  }));

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
      wide
      actions={
        <Link
          href="/login"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
        >
          Sign in to the workspace
          <ArrowRight size={16} />
        </Link>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              On this page
            </p>
            <nav className="mt-4 space-y-1 border-s border-border ps-4">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="mt-8 rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-bold">Need a hand?</p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-muted-foreground">
                Support tools live inside your signed-in workspace.
              </p>
              <Link
                href="/login"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--mkt-accent-deep)]"
              >
                Go to login
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </aside>

        <div className="space-y-5">
          {sections.map((section, index) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--mkt-accent)]/25 bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]">
                  <section.icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-xl font-black tracking-tight">{section.title}</h2>
                    <span className="text-lg font-bold tabular-nums text-border">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                    {section.body}
                  </p>
                  {section.steps.length > 0 ? (
                    <ol className="mt-5 grid gap-2 border-t border-border pt-5 sm:grid-cols-3">
                      {section.steps.map((step, stepIndex) => (
                        <li key={step} className="flex items-start gap-2 text-xs font-semibold">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-black text-muted-foreground">
                            {stepIndex + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </div>
              </div>
            </article>
          ))}

          <div className="border border-[var(--mkt-line)] bg-[var(--mkt-wash)] p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight">Still blocked?</h2>
            <p className="mt-2 max-w-lg text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
              Open your signed-in workspace and use the support tools, or ask the AI Assistant from
              any page.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
              >
                Go to login
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/assistant"
                className="inline-flex h-10 items-center rounded-md border border-[var(--mkt-line-strong)] bg-white px-4 text-sm font-semibold transition hover:border-[var(--mkt-accent)]"
              >
                AI Assistant
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MarketingPageShell>
  );
}
