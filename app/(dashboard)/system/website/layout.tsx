import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Website Content',
  'Edit every public marketing page: home, businesses, features, modules, pricing, docs, download, and about.',
  '/system/website'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
