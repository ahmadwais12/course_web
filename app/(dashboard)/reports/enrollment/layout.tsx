import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Enrollment Reports',
  'Enrollment status summaries, monthly trends, and period comparisons.',
  '/reports/enrollment'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
