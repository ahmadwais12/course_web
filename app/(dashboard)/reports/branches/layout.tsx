import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Branch Reports',
  'Generate branch-level student, enrollment, and financial reports with export options.',
  '/reports/branches'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
