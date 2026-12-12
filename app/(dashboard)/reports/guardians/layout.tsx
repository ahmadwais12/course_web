import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Reports',
  'Guardian coverage, linked students, and portal access insights.',
  '/reports/guardians'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
