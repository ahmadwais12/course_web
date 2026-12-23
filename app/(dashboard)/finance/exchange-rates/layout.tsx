import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Currencies & Exchange Rates',
  'Maintain dated exchange rates used by institute transactions and finance reports.',
  '/finance/exchange-rates'
);

export default function PageSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
