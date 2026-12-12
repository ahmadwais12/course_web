import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Branch Analytics',
  'Track branch-level student performance, enrollment trends, books, and financial KPIs.',
  '/analytics/branches'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
