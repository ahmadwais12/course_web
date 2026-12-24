import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'User Manual',
  'Full-width Pouyan user manual for CEO and Super Admin, with daily chapters and detailed information for every screen.',
  '/settings/manual'
);

export default function PageSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
