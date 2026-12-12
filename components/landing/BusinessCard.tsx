import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PublicBusinessOption, LandingBusinessOption } from '@/lib/public-business';

export function BusinessAvatar({
  business,
  size = 36,
}: {
  business: PublicBusinessOption;
  size?: number;
}) {
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  if (business.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={business.logoUrl}
        alt={business.name}
        width={size}
        height={size}
        className="shrink-0 rounded-md border border-[var(--mkt-line)] bg-white object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md border border-[var(--mkt-line)] bg-[var(--mkt-wash)] text-xs font-semibold text-[var(--mkt-ink-muted)]"
      style={{ width: size, height: size }}
    >
      {initials || '·'}
    </span>
  );
}

export default function BusinessCard({
  item,
  previewAccess = false,
}: {
  item: LandingBusinessOption;
  previewAccess?: boolean;
}) {
  const inner = (
    <>
      <div className="flex items-start gap-3">
        <BusinessAvatar business={item} size={40} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{item.name}</h3>
          <p className="mt-0.5 truncate text-xs text-[var(--mkt-ink-faint)]">/{item.slug}</p>
        </div>
        {item.published ? (
          <ArrowUpRight
            size={16}
            className="shrink-0 text-[var(--mkt-ink-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--mkt-accent)]"
          />
        ) : (
          <span className="shrink-0 border border-[var(--mkt-line)] bg-[var(--mkt-paper)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--mkt-ink-faint)]">
            Unpublished
          </span>
        )}
      </div>

      <p className="mt-3 line-clamp-2 flex-1 text-sm leading-[1.5] text-[var(--mkt-ink-muted)]">
        {item.tagline ||
          (item.published
            ? 'Public institute page and management panel.'
            : 'Not published yet. Activate this institute in the dashboard to publish its page.')}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--mkt-line)] pt-3">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--mkt-ink-faint)]">
          {item.plan || 'standard'}
        </span>
        {item.published ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mkt-accent-deep)]">
            Open page
            <ArrowRight size={12} />
          </span>
        ) : previewAccess ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mkt-accent-deep)]">
            Preview page
            <ArrowRight size={12} />
          </span>
        ) : (
          <span className="text-xs font-medium text-[var(--mkt-ink-faint)]">Dashboard only</span>
        )}
      </div>
    </>
  );

  if (!item.published) {
    const shell =
      'group flex h-full flex-col border border-dashed border-[var(--mkt-line-strong)] bg-white/70 p-4 opacity-85 transition hover:border-[var(--mkt-accent)] hover:opacity-100';
    if (previewAccess) {
      return (
        <Link href={`/${item.slug}`} className={shell}>
          {inner}
        </Link>
      );
    }
    return <div className={shell}>{inner}</div>;
  }

  return (
    <Link
      href={`/${item.slug}`}
      className="group flex h-full flex-col border border-[var(--mkt-line)] bg-white p-4 transition hover:border-[var(--mkt-accent)]"
    >
      {inner}
    </Link>
  );
}
