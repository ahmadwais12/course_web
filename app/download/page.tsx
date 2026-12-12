import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe, Monitor, Smartphone } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import { getLandingContent } from '@/lib/landing-content';
import { APP_NAME } from '@/lib/branding';

export const dynamic = 'force-dynamic';

export default async function DownloadPage() {
  const content = await getLandingContent();
  const page = content.pages.download;

  const clients = [
    {
      title: 'Website',
      desc: content.downloadNotes.web,
      icon: Globe,
      status: 'Available now',
      available: true,
      action: { href: '/login', label: 'Open web app' } as const,
    },
    {
      title: 'Mobile app',
      desc: content.downloadNotes.mobile,
      icon: Smartphone,
      status: 'Internal release',
      available: false,
      action: null,
    },
    {
      title: 'Desktop app (EXE)',
      desc: content.downloadNotes.desktop,
      icon: Monitor,
      status: 'Internal release',
      available: false,
      action: null,
    },
  ];

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
      actions={
        <Link
          href="/login"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
        >
          Open the web app
          <ArrowRight size={16} />
        </Link>
      }
    >
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {clients.map((client, index) => (
          <article
            key={client.title}
            className={`grid gap-5 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8 ${
              index < clients.length - 1 ? 'border-b border-border' : ''
            } ${client.available ? 'bg-gradient-to-r from-[var(--mkt-accent-soft)] via-transparent to-transparent' : ''}`}
          >
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                client.available
                  ? 'border-[var(--mkt-accent)]/40 bg-[var(--mkt-accent-soft)] text-[var(--mkt-accent-deep)]'
                  : 'border-border bg-muted/40 text-muted-foreground'
              }`}
            >
              <client.icon size={26} />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-black tracking-tight">{client.title}</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    client.available
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border border-border bg-muted text-muted-foreground'
                  }`}
                >
                  {client.status}
                </span>
              </div>
              <p className="mt-2 max-w-xl text-sm font-medium leading-relaxed text-muted-foreground">
                {client.desc}
              </p>
            </div>

            {client.action ? (
              <Link
                href={client.action.href}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
              >
                {client.action.label}
                <ArrowRight size={16} />
              </Link>
            ) : (
              <span className="inline-flex h-11 items-center justify-center rounded-xl border border-dashed border-border px-5 text-sm font-bold text-muted-foreground">
                Ask your admin for the link
              </span>
            )}
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          'Same account and permissions on every client.',
          'Mobile and desktop opens appear in System Viewer.',
          'The web app needs no install and updates itself.',
        ].map((line) => (
          <div
            key={line}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 text-sm font-medium"
          >
            <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[var(--mkt-accent-deep)]" />
            {line}
          </div>
        ))}
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-muted/30 p-7 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-black tracking-tight">Looking for the platform first?</h2>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            Browse the live institutes on {APP_NAME} before installing anything.
          </p>
        </div>
        <Link
          href="/businesses"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-bold transition hover:border-[var(--mkt-accent)]"
        >
          Open the directory
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </MarketingPageShell>
  );
}
