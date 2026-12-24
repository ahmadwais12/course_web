import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'System Docs',
  'Full-width Pouyan system documentation for CEO and Super Admin, with finance architecture and detailed information for every page.',
  '/settings/docs'
);

export default function PageSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
