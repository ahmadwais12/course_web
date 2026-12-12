import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Enrollment Analytics',
  'Analyze enrollment trends by month, day, season, branch, and academic entities.',
  '/analytics/enrollment'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
