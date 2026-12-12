import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Modules',
  description:
    'Student operations, HR, leave, support, finance, and analytics modules — the building blocks of the DreamFlow platform.',
  path: '/modules',
  keywords: ['DreamFlow modules', 'ERP modules', 'school ERP modules'],
});

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
