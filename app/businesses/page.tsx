import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import BusinessDirectory from '@/components/landing/BusinessDirectory';
import { getLandingContent } from '@/lib/landing-content';
import { listLandingBusinesses } from '@/lib/public-business';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function BusinessesPage() {
  const [businesses, content] = await Promise.all([
    listLandingBusinesses(),
    getLandingContent(),
  ]);
  const live = businesses.filter((item) => item.published).length;
  const draft = businesses.length - live;
  const page = content.pages.businesses;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const previewAccess = Boolean(user);

  const liveHint =
    businesses.length > 0
      ? ` ${businesses.length} institute${businesses.length === 1 ? '' : 's'} on the platform${
          live ? ` — ${live} live right now` : ''
        }.`
      : '';

  return (
    <MarketingPageShell
      title={page.title}
      description={`${page.description}${liveHint}`}
      eyebrow={page.eyebrow}
      wide
      actions={
        <Link
          href="/login"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
        >
          Sign in to manage your institute
          <ArrowRight size={16} />
        </Link>
      }
    >
      {businesses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
          <h2 className="text-xl font-black tracking-tight">No businesses yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm font-medium text-muted-foreground">
            Central businesses created in the dashboard will appear here with their public profile.
          </p>
        </div>
      ) : (
        <>
          <BusinessDirectory businesses={businesses} previewAccess={previewAccess} />

          {draft > 0 ? (
            <p className="rounded-2xl border border-border bg-muted/30 px-5 py-4 text-xs font-medium leading-relaxed text-muted-foreground">
              {draft} business{draft === 1 ? ' is' : 'es are'} still in draft. Publishing is
              controlled from the dashboard — drafts never appear publicly until activated
              {previewAccess ? ', though signed-in users can open them in preview mode' : ''}.
            </p>
          ) : null}
        </>
      )}
    </MarketingPageShell>
  );
}
